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
    private BoardRepo boardRepo;
    @Autowired
    private MovementRepo movementRepo;
    @Autowired
    private MovementService movementService;
    @Autowired
    private SpaceRepo spaceRepo;
    @Autowired
    private PlayerMatService playerMatService;

    public BoardElementPosition createNewBoardElementPositionFromPreviousSpaceState(BoardElementPosition previousPosition, Space newSpace, int roundNo, int step) {
        BoardElement element = previousPosition.getBoardElement();
        Board board = previousPosition.getBoard();
        BoardElementPosition pos = new BoardElementPosition(element, newSpace, roundNo, step, board);
        return boardElementPositionRepo.save(pos);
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
        List<Command> registers = playerMat.getProgramRegisters();
        Command cmd = registers.get(cardIndex);

        int stepNumber = cardIndex + 1;
        BoardElementPosition newPosition;

        if (cmd == Command.LEFT) {
            player.setHeading(player.getHeading().prev());
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(),currentRoundNo, stepNumber);
        } else if (cmd == Command.RIGHT) {
            player.setHeading(player.getHeading().next());
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, stepNumber );
        } else if (cmd == Command.FORWARD || cmd == Command.FAST_FORWARD || cmd == Command.FF_FORWARD) {
            int movementSteps = 1;
            if (cmd == Command.FAST_FORWARD) movementSteps = 2; // existing FAST_FORWARD kept as 2-step
            else movementSteps = 3; // new 3-step fast-forward
            Space targetSpace = computeTargetSpaceForPlayer(player, game.getBoard(), movementSteps, previousPosition);
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, targetSpace, currentRoundNo, stepNumber);
        } else {        // added else block so that it is easier for future command additions
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, stepNumber);
        }

        Movement movement = movementService.recordMovement(round, cmd, previousPosition, newPosition, stepNumber);
        round.getMovements().add(movement);
        return newPosition;
    }

    private Space computeTargetSpaceForPlayer(Player player, Board board, int movementSteps, BoardElementPosition previousPos) {
    /*
        Computes the new space for a player after movement.
        If the player falls off or into a pit, triggers a reboot.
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

        // Out of bounds -> reboot
        if (targetX < 0 || targetX >= board.getWidth() || targetY < 0 || targetY >= board.getHeight()) {
            handleReboot(player, board, previousPos.getSpace());
            return getRebootSpaceForType(previousPos.getSpace().getSpaceType(), board);
        }

        Space targetSpace = getSpaceByCoords(board, targetX, targetY);

        // Fell into a pit -> reboot
        boolean isPit = targetSpace.getPositions().stream()
                .anyMatch(pos -> pos.getBoardElement() instanceof Pit);

        if (isPit) {
            handleReboot(player, board, targetSpace);
            return getRebootSpaceForType(targetSpace.getSpaceType(), board);
        }

        return targetSpace;
    }

    @Autowired
    private PlayerPositionService playerPositionService;

    private void handleReboot(Player player, Board board, Space space) {
        UUID playerId = player.getId();
        UUID gameId = board.getGame().getId();

        Round latestRound = board.getGame().getRounds().isEmpty()
                ? null : board.getGame().getRounds().getLast();

        if (latestRound == null) {
            throw new IllegalStateException("No active round found for reboot handling");
        }

        //step 1:discard remaining cards
        Optional<PlayerMat> playerMat = playerMatService.getPlayerMatsForRound(latestRound.getId())
                .stream()
                .filter(pm -> pm.getPlayer().getId().equals(playerId))
                .findFirst();

        playerMat.ifPresent(mat -> {
            if (!mat.getProgramRegisters().isEmpty()) {
                playerMatService.discardRemainingCardsOnReboot(playerId, gameId);
                mat.getProgramRegisters().clear();
            }
        });

        //step 2:determine where to reboot
        Space rebootSpace = getRebootSpaceForType(space.getSpaceType(), board);

        //step 3:respawning the player
        playerPositionService.addPlayerToPosition(
                player,
                rebootSpace,
                latestRound.getRoundNumber(),
                0, // step 0 since reboot happens before card execution continues
                board
        );
    }


    private Space getRebootSpaceForType(SpaceType type, Board board) {
        System.out.println("Spaces with reboot tokens: " +
                board.getSpaces().stream()
                        .filter(s -> s.getPositions().stream()
                                .anyMatch(p -> p.getBoardElement() instanceof RebootToken))
                        .count());
        if (type == SpaceType.PRIMARY) {
            return board.getSpaces().stream()
                    .filter(space -> space.getPositions().stream().anyMatch(pos -> pos.getBoardElement() instanceof RebootToken))
                    .findFirst().orElseThrow(() -> new IllegalStateException("No RebootToken found on the primary board"));
        } else {
            return board.getSpaces().stream()
                    .filter(space -> space.getPositions().stream().anyMatch(pos -> "gear".equals(pos.getBoardElement().getType())))
                    .findFirst().orElseThrow(() -> new IllegalStateException("No gear space found for secondary board reboot"));
        }
    }



    public Space getSpaceByCoords(Board board, int x, int y) {
        return spaceRepo.findByBoard_IdAndXAndY(board.getId(), x, y).orElse(null);
    }

    @Transactional
    public Board setElementOnPosition(Board board, BoardElement element, int spacex, int spacey) {
        board = boardRepo.findById(board.getId())
                .orElseThrow(() -> new IllegalStateException("Board not found"));
        Space space = getSpaceByCoords(board, spacex, spacey);
        if (space == null)
            throw new IllegalStateException("Space not found at (" + spacex + "," + spacey + ")");

        BoardElementPosition boardElementPosition = new BoardElementPosition(element, space, 0, 0, board);
        boardElementPosition = boardElementPositionRepo.save(boardElementPosition);

        space.getPositions().add(boardElementPosition);
        spaceRepo.save(space);
        board.addPosition(boardElementPosition);
        boardRepo.save(board);

        return board;
    }
}
