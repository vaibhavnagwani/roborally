package com.group_e.roborally.services;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.group_e.roborally.dtos.PositionDTO;
import com.group_e.roborally.dtos.StructuredMovementStepDTO;
import com.group_e.roborally.dtos.StructuredPlayerMovementDTO;
import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.BoardElement;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.ConveyorBelt;
import com.group_e.roborally.model.Heading;
import com.group_e.roborally.model.Laser;
import com.group_e.roborally.model.Movement;
import com.group_e.roborally.model.Pit;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.model.Space;
import com.group_e.roborally.model.SpaceType;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.repositories.RoundRepo;

import jakarta.transaction.Transactional;

@Service
public class MovementService {

    @Autowired
    private MovementRepo movementRepo;

    @Autowired
    private RoundRepo roundRepo;

    public List<Command> getAllPossibleCommands(){
        return Arrays.stream(Command.values()).toList();
    }

    @Transactional
    public Movement recordMovement(Round round, Command cmd, BoardElementPosition from, BoardElementPosition to, int orderInRound, String playerName, int checkpointCnt) {
        Movement m = new Movement();
        m.setRound(round);
        m.setCommand(cmd);
        m.setFrom(from);
        m.setTo(to);
        m.setOrderInRound(orderInRound);
        m.setPlayerName(playerName);
        m.setCheckpointCnt(checkpointCnt);
        return movementRepo.save(m);
    }

    @Transactional
    public List<StructuredPlayerMovementDTO> structuredPlayerMovement(UUID roundId) {

        // Fetch and sort movements for this round
        List<Movement> allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingInt(Movement::getOrderInRound))
                .toList();

        // Group by player
        Map<BoardElement, List<Movement>> movementsByPlayer =
                allMovementsInRound.stream()
                        .collect(Collectors.groupingBy(m -> m.getFrom().getBoardElement()));

        List<StructuredPlayerMovementDTO> result = new ArrayList<>();

        for (var entry : movementsByPlayer.entrySet()) {
            Player player = (Player) entry.getKey();
            List<Movement> movements = entry.getValue();

            // We simulate heading changes for display purposes
            Heading simulatedHeading = player.getHeading();

            List<StructuredMovementStepDTO> steps = new ArrayList<>();

            for (Movement m : movements) {

                int fromX = m.getFrom().getSpace().getX();
                int fromY = m.getFrom().getSpace().getY();
                int toX = m.getTo() != null ? m.getTo().getSpace().getX() : fromX;
                int toY = m.getTo() != null ? m.getTo().getSpace().getY() : fromY;

                Command cmd = m.getCommand();
                Board board = m.getRound().getGame().getBoard();

                // --- Heading before / after this command ---
                Heading headingBefore = simulatedHeading;

                switch (cmd) {
                    case LEFT -> simulatedHeading = simulatedHeading.prev();
                    case RIGHT -> simulatedHeading = simulatedHeading.next();
                    case U_TURN -> simulatedHeading = simulatedHeading.next().next();
                    default -> {
                        // movement commands do not change heading here
                    }
                }

                Heading headingAfter = simulatedHeading;

                List<String> effects = new ArrayList<>();

                // Turning effects (pure rotation)
                if (cmd == Command.LEFT || cmd == Command.RIGHT || cmd == Command.U_TURN) {
                    effects.add(headingBefore + " --> " + headingAfter);
                }

                // Movement effects
                effects.addAll(computeMovementEffects(fromX, fromY, cmd, headingBefore, board));

                steps.add(new StructuredMovementStepDTO(
                        cmd,
                        m.getOrderInRound(),
                        m.getCheckpointCnt(),
                        headingAfter,
                        effects,
                        new PositionDTO(fromX, fromY),
                        new PositionDTO(toX, toY)
                ));
            }

            result.add(new StructuredPlayerMovementDTO(player.getId(), steps));
        }

        return result;
    }

    private List<String> computeMovementEffects(int fromX, int fromY, Command cmd, Heading headingBefore, Board board) {
        int steps = 0;
        Heading moveDir = headingBefore;

        switch (cmd) {
            case FORWARD -> steps = 1;
            case FAST_FORWARD -> steps = 2;
            case FF_FORWARD -> steps = 3;
            case MOVE_BACKWARD -> {
                steps = 1;
                moveDir = opposite(headingBefore);
            }
            default -> {
                // Non-movement commands: no board interaction
                return List.of();
            }
        }

        return scanPathForBoardEffects(fromX, fromY, steps, moveDir, board);
    }

    private Heading opposite(Heading h) {
        return switch (h) {
            case NORTH -> Heading.SOUTH;
            case SOUTH -> Heading.NORTH;
            case EAST  -> Heading.WEST;
            case WEST  -> Heading.EAST;
        };
    }

    private List<String> scanPathForBoardEffects(int x, int y, int steps, Heading dir, Board board) {
        List<String> actions = new ArrayList<>();

        int dx = 0, dy = 0;
        switch (dir) {
            case NORTH -> dy = -1;
            case SOUTH -> dy = 1;
            case EAST  -> dx = 1;
            case WEST  -> dx = -1;
        }

        int nx = x;
        int ny = y;

        for (int i = 0; i < steps; i++) {

            nx += dx;
            ny += dy;

            // Off-board
            if (nx < 0 || nx >= board.getWidth() || ny < 0 || ny >= board.getHeight()) {
                actions.add("Went off the board!");
                return actions;
            }

            int finalNx = nx;
            int finalNy = ny;

            BoardElement element = board.getPositions().stream()
                    .filter(pos -> pos.getSpace().getX() == finalNx && pos.getSpace().getY() == finalNy)
                    .map(BoardElementPosition::getBoardElement)
                    .findFirst()
                    .orElse(null);

            if (element instanceof Pit) actions.add("Fell into a Pit!");
            if (element instanceof ConveyorBelt) actions.add("Stepped on a Conveyor Belt: " + finalNx + "," + finalNy);
            if (element instanceof Laser) actions.add("Hit by a Laser!");

            Space space = board.getSpaces().stream()
                    .filter(s -> s.getX() == finalNx && s.getY() == finalNy)
                    .findFirst()
                    .orElse(null);

            if (space != null) {
                if (space.getSpaceType() == SpaceType.ENERGY) actions.add("Stepped on an Energy Space: " + finalNx + "," + finalNy);
                if (space.getSpaceType() == SpaceType.CHECKPOINT) actions.add("Stepped on a Checkpoint: " + finalNx + "," + finalNy);
            }
        }

        return actions;
    }
}
