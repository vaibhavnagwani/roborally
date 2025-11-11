package com.group_e.roborally.services;

import com.group_e.roborally.dtos.PlayerMovementDTO;
import com.group_e.roborally.dtos.PositionTransitionDTO;
import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.*;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class BoardElementPositionService {

    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;

    @Autowired
    private RoundRepo roundRepo;
    @Autowired
    private BoardRepo boardRepo;
    @Autowired
    private MovementRepo movementRepo;
    @Autowired
    private MovementService movementService;
    @Autowired
    private SpaceRepo spaceRepo;
    @Autowired
    private BoardElementService boardElementService;

    private Player player;
    @Autowired
    private GameService gameService;

    public BoardElementPosition createNewBoardElementPositionFromPreviousSpaceState(BoardElementPosition previousPosition, Space newSpace, int roundNo, Player player, int step) {
        BoardElement element = previousPosition.getBoardElement();
        Board board = previousPosition.getBoard();
        BoardElementPosition pos = setElementOnPosition(board, element, newSpace.x, newSpace.y, roundNo, player, step);
        return pos;
    }

    public BoardElementPosition getBoardElementPositionForASpecificRound(UUID boardElementId, UUID roundId) {
        return boardElementPositionRepo.findFirstByBoardElement_IdOrderByIdDesc(boardElementId)
                .orElseThrow(() -> new IllegalStateException(
                        "No BoardElementPosition found for element " + boardElementId));
    }

    public void saveBoardElementPosition(BoardElementPosition boardElementPosition) {
        boardElementPositionRepo.save(boardElementPosition);
    }

    public List<PlayerMovementDTO> getAllPlayerPositionsThroughRound(UUID roundId) {
        // 1. Fetch all movements for this round, sorted by orderInRound
        List<Movement> allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingInt(Movement::getOrderInRound))
                .toList();

        // 2. Group movements by player (BoardElement)
        Map<BoardElement, List<Movement>> movementsByPlayer = allMovementsInRound.stream()
                .collect(Collectors.groupingBy(m -> m.getFrom().getBoardElement()));

        // 3. Build DTOs for each player
        List<PlayerMovementDTO> result = new ArrayList<>();

        for (var entry : movementsByPlayer.entrySet()) {
            BoardElement player = entry.getKey();
            List<Movement> movements = entry.getValue();

            List<PositionTransitionDTO> transitions = movements.stream()
                    .map(m -> new PositionTransitionDTO(
                            m.getFrom().getSpace().getId(),
                            m.getTo() != null ? m.getTo().getSpace().getId() : null
                    ))
                    .toList();

            result.add(new PlayerMovementDTO(player.getId(), transitions));
        }

        return result;
    }

    // @Transactional
    // Activation phase
    public BoardElementPosition executeCardForAPlayerInRound(PlayerMat playerMat, UUID roundId, int cardIndex, Game game, BoardElementPosition previousPosition) {
        /*
            This method executes the card command for the player, both from the playerMat. Returns the
            BoardElementPosition after the movement according to the card.
        */
        Player player = playerMat.getPlayer();
        if (player == null) throw new IllegalArgumentException("playerMat has no player");
        UUID playerId = player.getId();

        Round round = game.getRounds().stream().filter(r -> r.getId().equals(roundId)).findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Round not found: " + roundId));

        int currentRoundNo = round.getRoundNumber();
        String playerName = player.getName();
        List<Command> registers = playerMat.getProgramRegisters();
        Command cmd = registers.get(cardIndex);

        int stepNumber = cardIndex + 1;
        BoardElementPosition newPosition;

        if (cmd == Command.LEFT) {
            player.setHeading(player.getHeading().prev());
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(),currentRoundNo, player, stepNumber);
        } else if (cmd == Command.RIGHT) {
            player.setHeading(player.getHeading().next());
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, player, stepNumber );
        } else if (cmd == Command.FORWARD || cmd == Command.FAST_FORWARD || cmd == Command.FF_FORWARD) {
            int movementSteps = 1;
            if (cmd == Command.FORWARD) movementSteps = 1;
            else if (cmd == Command.FAST_FORWARD) movementSteps = 2; // existing FAST_FORWARD kept as 2-step
            else if (cmd == Command.FF_FORWARD) movementSteps = 3; // new 3-step fast-forward
            Space targetSpace = computeTargetSpaceForPlayer(player, game.getBoard(), movementSteps, previousPosition);
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, targetSpace, currentRoundNo, player, stepNumber);
        } else {        // added else block so that it is easier for future command additions
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, player, stepNumber);
        }

        Movement movement = movementService.recordMovement(round, cmd, previousPosition, newPosition, stepNumber, playerName);
        round.getMovements().add(movement);
        return newPosition;
    }

    private Space computeTargetSpaceForPlayer(Player player, Board board, int movementSteps, BoardElementPosition previousPos) {
        /*
            This is a helper method for computing the new space after movement via commands, on the prev space.
            Returns the updated Space.
        */
        int startX = previousPos.getSpace().getX();
        int startY = previousPos.getSpace().getY();

        int targetX = startX;
        int targetY = startY;
        switch (player.getHeading()) {
            case NORTH -> targetY -= movementSteps;
            case SOUTH -> targetY += movementSteps;
            case EAST -> targetX += movementSteps;
            case WEST -> targetX -= movementSteps;
        }
        //prevents overflow of player from the board. Player stays at previous position for now, in case.
        if (targetX < 0||targetX >= board.getWidth() || targetY < 0||targetY >= board.getHeight()) {
            return previousPos.getSpace();
        }
        return getSpaceByCoords(board, targetX, targetY);
    }

    public Space getSpaceByCoords(Board board, int x, int y) {
        return spaceRepo.findByBoard_IdAndXAndY(board.getId(), x, y).orElse(null);
    }

    public BoardElementPosition setElementOnPosition(Board board, BoardElement element, int spacex, int spacey, int roundNo, Player player, int stepNumber) {
        Space space = getSpaceByCoords(board, spacex, spacey);
        List<Player> players = gameService.getAllPlayersInGame(board.getGame().getId());

        boardElementService.checkForEnergyCubes(board, space, element, stepNumber);
        boardElementService.checkForCheckpoints(board, space, element, player, stepNumber);
        if(boardElementService.checkWinner(board, space, element, players, stepNumber)){
            gameService.endGame(board.getGame().getId(), board.getGame().getOwner().getId());
        }

        var boardElementPosition = new BoardElementPosition(element, space, roundNo, stepNumber, board);

        boardElementPositionRepo.save(boardElementPosition);
        board.addPosition(boardElementPosition);
        boardRepo.save(board);
        return boardElementPosition;
    }


}
