package com.group_e.roborally.services;

import com.group_e.roborally.dtos.InteractiveChoiceRequest;
import com.group_e.roborally.dtos.PlayerMovementDTO;
import com.group_e.roborally.dtos.PlayerPositionSnapshot;
import com.group_e.roborally.dtos.PositionTransitionDTO;
import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

import static com.group_e.roborally.model.Heading.*;

@Service
public class BoardElementPositionService {
    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;
    @Autowired
    private MovementRepo movementRepo;
    @Autowired
    private MovementService movementService;
    @Autowired
    private SpaceRepo spaceRepo;
    @Autowired
    private PlayerMatService playerMatService;
    @Autowired
    private BoardElementService boardElementService;
    @Autowired
    private PlayerMatRepo playerMatRepo;

    @Autowired
    private InteractiveChoiceService interactiveChoiceService;

    @Autowired
    private RoundRepo roundRepo;
    @Autowired
    private PlayerService playerService;
    @Autowired
    private BoardRepo boardRepo;


    @Transactional
    public BoardElementPosition createNewBoardElementPositionFromPreviousSpaceState(BoardElementPosition previousPosition, Space newSpace, int roundNo, double step, Command cmd, Round round) {
        BoardElement element = previousPosition.getBoardElement();
//        Board board = previousPosition.getBoard();
        Board board = boardRepo.findById(element.getBoard().getId()).orElse(null);
        BoardElementPosition pos = setElementOnPosition(board, element, newSpace.x, newSpace.y, roundNo, step, cmd, round);
        return pos;
    }

    public Space getPriorityAntennaSpace(Board board) {
        return board.getPositions().stream()
                .filter(p -> p.getBoardElement() instanceof PriorityAntenna)
                .findFirst()
                .orElseThrow()
                .getSpace();
    }

    public BoardElementPosition getBoardElementPositionForASpecificRound(UUID boardElementId, UUID roundId) {
        return boardElementPositionRepo.findFirstByBoardElement_IdOrderByIdDesc(boardElementId)
                .orElseThrow(() -> new IllegalStateException(
                        "No BoardElementPosition found for element " + boardElementId));
//        var neededRound = roundRepo.findById(roundId).orElseThrow();
//        return boardElementPositionRepo.findFirstByBoardElement_IdAndRoundNoOrderByIdDesc(boardElementId,neededRound.getRoundNumber() )
//                .orElseThrow(() -> new IllegalStateException(
//                        "No BoardElementPosition found for element " + boardElementId));
    }


    public void saveBoardElementPosition(BoardElementPosition boardElementPosition) {
        boardElementPositionRepo.save(boardElementPosition);
    }

    public List<PlayerMovementDTO> getAllPlayerPositionsThroughRound(UUID roundId) {
        // 1. Fetch all movements for this round, sorted by orderInRound
        List<Movement> allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingDouble(Movement::getOrderInRound))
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

    private Command resolveAgain(
            List<Command> registers,
            int cardIndex,
            Command cmd,
            BoardElementPosition fallbackPosition
    ) {
        if (cmd != Command.AGAIN) {
            return cmd;
        }

        for (int i = cardIndex - 1; i >= 0; i--) {
            Command previous = registers.get(i);
            if (previous != Command.AGAIN) {
                return previous;
            }
        }

        // No previous non-AGAIN command → AGAIN does nothing
        return null;
    }


    @Transactional
    public BoardElementPosition executeCardForAPlayerInRound(PlayerMat playerMat, UUID roundId, int cardIndex, Game game, BoardElementPosition oldPreviousPosition) {


//        BoardElementPosition previousPosition = getCurrentPositionForBoardElement(oldPreviousPosition.getBoardElementId());
//        BoardElementPosition previousPosition = getBoardElementPositionForASpecificRound(oldPreviousPosition.getBoardElementId(), roundId);
        BoardElementPosition previousPosition = oldPreviousPosition;

        playerMat = playerMatRepo.findById(playerMat.getMatId()).orElseThrow();

        Player player = playerMat.getPlayer();
        if (player == null) throw new IllegalArgumentException("playerMat has no player");

        Round round = playerMat.getRound();

        int currentRoundNo = round.getRoundNumber();
        String playerName = player.getName();

        List<Command> registers = playerMat.getProgramRegisters();

        // Fallback to DB if needed
        if (registers.isEmpty()) {
            registers = playerMatService.getRegistersForMat(playerMat.getMatId());
        }

        // *** HARD GUARD ***
        if (cardIndex >= registers.size()) {
            // No more commands for this player – nothing to execute for this step.
            // Just keep them where they are.
            return previousPosition;
        }

        Command cmd = registers.get(cardIndex);
        int stepNumber = cardIndex + 1;

        BoardElementPosition newPosition = previousPosition;
        // Handle INTERACTIVE - this updates cmd with the player's choice
        if (cmd == Command.INTERACTIVE) {
            // Broadcast current player positions before requesting choice
            List<PlayerPositionSnapshot> currentPositions = getAllCurrentPlayerPositions(game);

            InteractiveChoiceRequest request = new InteractiveChoiceRequest(
                    game.getId(),
                    player.getId(),
                    roundId,
                    cardIndex,
                    Command.INTERACTIVE.options,
                    "MOVEMENT",
                    currentPositions
            );
            cmd = interactiveChoiceService.requestPlayerChoice(request, 30);
            System.out.println("Received interactive choice: " + cmd + " - continuing execution");
        }

        if (cmd == Command.INTERACTIVE_L_R_UTURN){
            // Broadcast current player positions before requesting choice
            List<PlayerPositionSnapshot> currentPositions = getAllCurrentPlayerPositions(game);

            InteractiveChoiceRequest request = new InteractiveChoiceRequest(
                    game.getId(),
                    player.getId(),
                    roundId,
                    cardIndex,
                    Command.INTERACTIVE_L_R_UTURN.options,
                    "TURNING",
                    currentPositions
            );
            cmd = interactiveChoiceService.requestPlayerChoice(request, 30);
            System.out.println("Received interactive choice: " + cmd + " - continuing execution");
        }

        if (cmd == Command.AGAIN){
            cmd = resolveAgain(registers, cardIndex, cmd, newPosition);
            if (cmd == null) {
                return newPosition;
            }
        }
        if (cmd == Command.U_TURN) {
            player.setHeading(player.getHeading().prev().prev());
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, stepNumber, cmd, round );
        } else if (cmd == Command.LEFT) {
            player.setHeading(player.getHeading().prev());
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(),currentRoundNo, stepNumber, cmd, round);
        } else if (cmd == Command.RIGHT) {
            player.setHeading(player.getHeading().next());
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, stepNumber, cmd, round);
        } else if (cmd == Command.FORWARD || cmd == Command.FAST_FORWARD || cmd == Command.FF_FORWARD) {
            int movementSteps = 1;
            if (cmd == Command.FAST_FORWARD) movementSteps = 2;
            else if (cmd == Command.FF_FORWARD) movementSteps = 3;
            Space targetSpace = computeTargetSpaceForPlayer(player, game.getBoard(), movementSteps, previousPosition, stepNumber);
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, targetSpace, currentRoundNo, stepNumber, cmd, round);
        }
        else if (cmd == Command.MOVE_BACKWARD) {
            int movementSteps = -1;
            Space targetSpace = computeTargetSpaceForPlayer(player, game.getBoard(), movementSteps, previousPosition, stepNumber);
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, targetSpace, currentRoundNo, stepNumber, cmd, round);
        }

        else {        // added else block so that it is easier for future command additions
            newPosition = createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, stepNumber, cmd, round);
        }

        return newPosition;
    }


    @Transactional
    protected Space computeTargetSpaceForPlayer(Player player, Board board, int movementSteps, BoardElementPosition previousPos, int stepNumber) {

        board = boardRepo.getReferenceById(board.getId());

        Map<UUID, Space> simulatedPositions = new HashMap<>();
        for (Player p : playerService.getAllPlayersInGame(board)) {
            simulatedPositions.put(
                    p.getId(),
                    getCurrentPositionForBoardElement(p.getId()).getSpace()
            );
        }

        Space currentSpace = previousPos.getSpace();
        Heading heading = player.getHeading();

//        board = boardRepo.getReferenceById(board.getId());

        UUID roundId = board.getGame().getRounds().getLast().getId();
        Round currentRound = roundRepo.getReferenceById(roundId);

        boolean movingBackward = movementSteps < 0;

        int steps = Math.abs(movementSteps);

        double pushCounter = 0.33;

        for (int step = 0; step < steps; step++) {

            if(step>1){
                System.out.println("More than 1 push");
            }

            board = boardRepo.getReferenceById(board.getId());

            int dx = 0, dy = 0;

            switch (heading) {
                case NORTH -> dy = -1;
                case SOUTH -> dy = 1;
                case EAST  -> dx = 1;
                case WEST  -> dx = -1;
            }

            if (movingBackward) {
                dx = -dx;
                dy = -dy;
            }

            int nextX = currentSpace.getX() + dx;
            int nextY = currentSpace.getY() + dy;


            // Out of bounds -> reboot
            if (nextX < 0 || nextX >= board.getWidth() || nextY < 0 || nextY >= board.getHeight()) {
                handleReboot(player, board, currentSpace, stepNumber, previousPos);
                return getRebootSpaceForType(currentSpace.getSpaceType(), board, player);
            }

            Space nextSpace = getSpaceByCoords(board, nextX, nextY);

            if(movingBackward){
                heading = heading.prev().prev();
            }

            // WALL CHECK — NEW LOGIC
            if (isBlockedByWall(player, currentSpace, nextSpace, heading)) {
                // Stay on currentSpace if blocked
                return currentSpace;
            }

            // Pit -> reboot
            boolean isPit = nextSpace.getPositions().stream()
                    .anyMatch(pos -> pos.getBoardElement() instanceof Pit);

            if (isPit) {
                handleReboot(player, board, nextSpace, stepNumber, previousPos);
                return getRebootSpaceForType(nextSpace.getSpaceType(), board, player);
            }

            Player occupyingPlayer = simulatedPositions.entrySet().stream()
                    .filter(e ->
                            e.getValue() != null &&
                                    nextSpace != null &&
                                    e.getValue().getId() == nextSpace.getId() &&
                                    !e.getKey().equals(player.getId())
                    )
                    .map(e -> playerService.getPlayerById(e.getKey()))
                    .findFirst()
                    .orElse(null);



            if (occupyingPlayer != null) {
                List<PushMove> pushChain = new ArrayList<>();

                List<Player> playersInGame = playerService.getAllPlayersInGame(board);

//                for (Player p : playersInGame) {
//                    simulatedPositions.put(p.getId(), getCurrentPositionForBoardElement(p.getId()).getSpace());
//                }

                boolean pushSucceeded = resolvePushChain(
                        board,
                        occupyingPlayer,
                        heading,
                        pushChain,
                        new HashSet<>(),
                        simulatedPositions
                );

                if (!pushSucceeded) {
                    return currentSpace; // entire move blocked
                }

                // Apply push movements from farthest → closest
                for (int i = pushChain.size() - 1; i >= 0; i--) {
                    PushMove move = pushChain.get(i);
//                    BoardElementPosition prev = getCurrentPositionForBoardElement(move.player.getId());
                    BoardElementPosition prev = getBoardElementPositionForASpecificRound(move.player.getId(), null);

                    Space targetSpace = move.to;

                    if(move.to == null){
                        Space rebootSpace = handleReboot(move.player, board, prev.getSpace(), (stepNumber+pushCounter), prev);
                        simulatedPositions.put(move.player.getId(), rebootSpace);

                        continue;
                    }

                    createNewBoardElementPositionFromPreviousSpaceState(
                            prev,
                            targetSpace,
                            prev.getRoundNo(),
                            stepNumber - pushCounter, // keeping it small so it never reaches 0.5
                            null,
                            currentRound
                    );

                    simulatedPositions.put(move.player.getId(), targetSpace);
                }
            }

            // If not blocked, move into nextSpace
            currentSpace = nextSpace;
            simulatedPositions.put(player.getId(), currentSpace);
            pushCounter -= 0.11;
        }

        return currentSpace;
    }

    private boolean resolvePushChain(
            Board board,
            Player pushed,
            Heading heading,
            List<PushMove> result,
            Set<UUID> visited,
            Map<UUID, Space> simulatedPositions
    ) {


        if (!visited.add(pushed.getId())) {
            return false; // cycle → blocked
        }

//        Space from = simulatedPositions.get(pushed.getId());
        Space from = getBoardElementPositionForASpecificRound(pushed.getId(), null).getSpace();
        Space to = getNextSpace(board, from, heading);

        // 1. Bounds
        if (to == null) {
            result.add(new PushMove(pushed, from, null)); // null = off board
            simulatedPositions.put(pushed.getId(), null);
            return true;
        }

        // 2. Walls
        if (isBlockedByWall(pushed, from, to, heading)) {
            return false;
        }

        // 4. Another player?
        Player next = simulatedPositions.entrySet().stream()
                .filter(e -> e.getValue() != null
                        && to != null
                        && e.getValue().getId() == to.getId())
                .map(e -> playerService.getPlayerById(e.getKey()))
                .findFirst()
                .orElse(null);


        if (next != null) {
            if (!resolvePushChain(board, next, heading, result, visited, simulatedPositions)) {
                return false;
            }
        }

        simulatedPositions.put(pushed.getId(), to);

        // 5. This push is valid
        result.add(new PushMove(pushed, from, to));
        return true;
    }

    private Space getNextSpace(Board board, Space from, Heading heading) {
        int dx = 0, dy = 0;
        switch (heading) {
            case NORTH -> dy = -1;
            case SOUTH -> dy = 1;
            case EAST  -> dx = 1;
            case WEST  -> dx = -1;
        }

        int x = from.getX() + dx;
        int y = from.getY() + dy;

        if (x < 0 || x >= board.getWidth() || y < 0 || y >= board.getHeight()) {
            return null;
        }

        return getSpaceByCoords(board, x, y);
    }

    @Transactional
    public Space handleReboot(Player player, Board board, Space space, double stepNumber, BoardElementPosition previousPos) {
        UUID playerId = player.getId();
        UUID gameId = board.getGame().getId();

        Round latestRound = board.getGame().getRounds().isEmpty()
                ? null : board.getGame().getRounds().getLast();

        if (latestRound == null) {
            throw new IllegalStateException("No active round found for reboot handling");
        }

        //step 1:discard remaining cards
        PlayerMat playerMat = playerMatService.getPlayerMatsForRound(latestRound.getId())
                .stream()
                .filter(pm -> pm.getPlayer().getId().equals(playerId))
                .findFirst().get();

        if (!playerMat.getProgramRegisters().isEmpty()) {
            playerMatService.discardRemainingCardsOnReboot(playerId, gameId);
            playerMat.getProgramRegisters().clear();
        }

        //step 2:determine where to reboot
        Space rebootSpace = getRebootSpaceForType(space.getSpaceType(), board, player);

        //step 3:respawning the player
        createNewBoardElementPositionFromPreviousSpaceState(previousPos, rebootSpace, latestRound.getRoundNumber(), stepNumber, null, latestRound);

        return rebootSpace;
    }
    @Transactional
    protected Space getRebootSpaceForType(SpaceType type, Board board, Player player) {
        UUID boardId = board.getId();

        //primary → respawn on the reboot token
        if (type == SpaceType.PRIMARY) {
            BoardElementPosition rebootPos =
                    boardElementPositionRepo.findFirstByBoard_IdAndBoardElement_Type(boardId, "reboot_token")
                            .orElseThrow(() ->
                                    new IllegalStateException("No RebootToken found on the primary board"));

            return rebootPos.getSpace();
        }

        //secondary → respawn on the gear assigned to the player
        UUID playerId = player.getId();

        BoardElementPosition gearPos = boardElementPositionRepo.findGearPositionForPlayer(boardId, playerId).orElse(null);

        return gearPos.getSpace();
    }

    public Space getSpaceByCoords(Board board, int x, int y) {
        return spaceRepo.findByBoard_IdAndXAndY(board.getId(), x, y).orElse(null);
    }

    @Transactional
    public BoardElementPosition setElementOnPosition(Board board, BoardElement element, int spacex, int spacey, int roundNo, double stepNumber, Command cmd, Round round) {
        Space space = getSpaceByCoords(board, spacex, spacey);
        if (space == null)
            throw new IllegalStateException("Space not found at (" + spacex + "," + spacey + ")");

        boardElementService.checkForEnergyCubes(board, space, element, stepNumber);
        boardElementService.checkForCheckpoints(board, space, element, stepNumber);

        Space finalSpace = space;

        //handling players differently since they can move via conveyors etc.
        if (element instanceof Player player) {
//            BoardElementPosition previousPosition = getCurrentPositionForBoardElement(element.getId());
            BoardElementPosition previousPosition = getBoardElementPositionForASpecificRound(element.getId(), null);

            if (round != null && previousPosition != null) {
                BoardElementPosition intermediatePosition = new BoardElementPosition(element, space, roundNo, stepNumber, board);
                boardElementPositionRepo.save(intermediatePosition);
                movementService.recordMovement(round, cmd, previousPosition, intermediatePosition, stepNumber, player.getName(), player.getHeading());
            }
        } else {
            //static elements like gear, pit, reboot_token should stay where placed
            finalSpace = space;
        }

        var boardElementPosition = new BoardElementPosition(element, finalSpace, roundNo, stepNumber, board);
        boardElementPositionRepo.save(boardElementPosition);
        board.addPosition(boardElementPosition);

        return boardElementPosition;
    }

    public BoardElementPosition getCurrentPositionForBoardElement(UUID boardElementId) {

        return boardElementPositionRepo.findAll().stream()
                .filter(pos -> pos.getBoardElement().getId().equals(boardElementId))
                .max(Comparator.comparing(BoardElementPosition::getId))
                .orElse(null);
    }

    /**
     * Get current positions of all players in a game for broadcasting before interactive choice.
     */
    public List<PlayerPositionSnapshot> getAllCurrentPlayerPositions(Game game) {
        List<PlayerPositionSnapshot> snapshots = new ArrayList<>();

        Board board = game.getBoard();
        if (board == null) return snapshots;

        // Get all player positions on this board
        List<BoardElementPosition> allPositions = boardElementPositionRepo.findAll().stream()
                .filter(pos -> pos.getBoard().getId().equals(board.getId()))
                .filter(pos -> pos.getBoardElement() instanceof Player)
                .toList();

        // Group by player and get the latest position for each
        Map<UUID, BoardElementPosition> latestPositions = new HashMap<>();
        for (BoardElementPosition pos : allPositions) {
            UUID playerId = pos.getBoardElement().getId();
            BoardElementPosition existing = latestPositions.get(playerId);
            if (existing == null ||
                pos.getRoundNo() > existing.getRoundNo() ||
                (pos.getRoundNo() == existing.getRoundNo() && pos.getStep() > existing.getStep())) {
                latestPositions.put(playerId, pos);
            }
        }

        // Convert to snapshots
        for (BoardElementPosition pos : latestPositions.values()) {
            Player player = (Player) pos.getBoardElement();
            Space space = pos.getSpace();
            snapshots.add(new PlayerPositionSnapshot(
                    player.getId(),
                    player.getName(),
                    space.getX(),
                    space.getY(),
                    player.getHeading()
            ));
        }

        return snapshots;
    }

    public Space checkEndedMoveOnConveyorBelt(Board board, Player element, int spacex, int spacey) {

        // find conveyor on this space
        var conveyorPos = board.getPositions().stream()
                .filter(p -> p.getBoardElement() instanceof ConveyorBelt
                        && p.getSpace().getX() == spacex
                        && p.getSpace().getY() == spacey)
                .findFirst();

        // If no conveyor belt here, player stays
        if (conveyorPos.isEmpty()) {
            return getSpaceByCoords(board, spacex, spacey);
        }

        ConveyorBelt conveyor = (ConveyorBelt) conveyorPos.get().getBoardElement();
        ConveyorBeltDirection dir = conveyor.getDirection();

        int newX = spacex;
        int newY = spacey;

        // -----------------------------------------
        // 1) TURN CONVEYORS → rotate only
        // -----------------------------------------
        if (isTurnDirection(dir)) {
//            element.setHeading(applyTurn(element.getHeading(), dir));
            return getSpaceByCoords(board, newX, newY); // no movement
        }

        // -----------------------------------------
        // 2) NORMAL CONVEYORS → movement
        // -----------------------------------------
        switch (dir) {
            case SOUTH -> newY += 1;
            case NORTH -> newY -= 1;
            case EAST  -> newX += 1;
            case WEST  -> newX -= 1;

            // Double step straight
            case SOUTH_SOUTH -> newY += 2;
            case NORTH_NORTH -> newY -= 2;
            case EAST_EAST   -> newX += 2;
            case WEST_WEST   -> newX -= 2;

            case SOUTH_WEST -> { newY += 1; newX -= 1; }
            case SOUTH_EAST -> { newY += 1; newX += 1; }
            case NORTH_WEST -> { newY -= 1; newX -= 1; }
            case NORTH_EAST -> { newY -= 1; newX += 1; }

            case WEST_NORTH -> { newX -= 1; newY -= 1; }
            case WEST_SOUTH -> { newX -= 1; newY += 1; }
            case EAST_NORTH -> { newX += 1; newY -= 1; }
            case EAST_SOUTH -> { newX += 1; newY += 1; }
        }

        return getSpaceByCoords(board, newX, newY);
    }

    public List<BoardElementPosition> getAllPositions() {
        return boardElementPositionRepo.findAll();
    }

    public boolean isBlockedByWall(Player player,
                                   Space currentSpace,
                                   Space targetSpace,
                                   Heading heading) {

        // 1) Check walls on the CURRENT space (exit walls)
        if (hasWallOnSide(currentSpace, heading)) {
            return true;
        }

        // 2) Check walls on the TARGET space (entry walls)
        Heading opposite = heading.prev().prev(); // e.g., NORTH -> SOUTH
        if (hasWallOnSide(targetSpace, opposite)) {
            return true;
        }

        return false;
    }

    private boolean hasWallOnSide(Space space, Heading wallSide) {
        return space.getPositions().stream()
                .map(BoardElementPosition::getBoardElement)
                .filter(be -> be instanceof Wall)
                .map(be -> (Wall) be)
                .anyMatch(wall -> wall.getWallPosition().name()
                        .equalsIgnoreCase(wallSide.name()));
    }

    public boolean isTurnDirection(ConveyorBeltDirection direction) {
        return switch (direction) {
            case ConveyorBeltDirection.GO_WEST_TURN_SOUTH,
                 ConveyorBeltDirection.GO_WEST_TURN_NORTH,
                 ConveyorBeltDirection.GO_EAST_TURN_NORTH,
                 ConveyorBeltDirection.GO_EAST_TURN_SOUTH,
                 ConveyorBeltDirection.GO_SOUTH_TURN_EAST,
                 ConveyorBeltDirection.GO_SOUTH_TURN_WEST,
                 ConveyorBeltDirection.GO_NORTH_TURN_EAST,
                 ConveyorBeltDirection.GO_NORTH_TURN_WEST -> true;
            default -> false;
        };
    }

    public Heading applyTurn(Heading current, ConveyorBeltDirection dir) {
        return switch (current) {

            // Player was vertical → must end up horizontal (WEST or EAST)
            case NORTH, SOUTH -> switch (dir) {

                // Cases that should end in WEST according to your test
                case GO_WEST_TURN_SOUTH,
                     GO_WEST_TURN_NORTH,
                     GO_SOUTH_TURN_WEST,
                     GO_NORTH_TURN_WEST -> Heading.WEST;

                // Cases that should end in EAST according to your test
                case GO_EAST_TURN_SOUTH,
                     GO_EAST_TURN_NORTH,
                     GO_SOUTH_TURN_EAST,
                     GO_NORTH_TURN_EAST -> Heading.EAST;

                // Any non-turn conveyor: keep heading
                default -> current;
            };

            // Player was horizontal → must end up vertical (NORTH or SOUTH)
            case EAST, WEST -> switch (dir) {

                // Cases that should end in SOUTH
                case GO_WEST_TURN_SOUTH,
                     GO_EAST_TURN_SOUTH,
                     GO_SOUTH_TURN_EAST,
                     GO_SOUTH_TURN_WEST -> Heading.SOUTH;

                // Cases that should end in NORTH
                case GO_WEST_TURN_NORTH,
                     GO_EAST_TURN_NORTH,
                     GO_NORTH_TURN_EAST,
                     GO_NORTH_TURN_WEST -> Heading.NORTH;

                default -> current;
            };
        };
    }

    @Transactional
    public List<ConveyorEffect> activateOccupiedConveyorBelts(List<BoardElementPosition> playerPositionsThisStep, Set<UUID> conveyorActivatedThisCard, int cardIndex, UUID roundId) {
        Round round = roundRepo.findById(roundId).orElseThrow();

        List<ConveyorEffect> effects = new ArrayList<>();

        for (BoardElementPosition playerPos : playerPositionsThisStep) {

            UUID playerId = playerPos.getBoardElement().getId();

            if (conveyorActivatedThisCard.contains(playerId)) {
                continue; // already consumed conveyor this card
            }

            Space space = playerPos.getSpace();

            Optional<ConveyorBelt> conveyorOpt = space.getPositions().stream()
                    .map(p -> p.getBoardElement())
                    .filter(be -> be instanceof ConveyorBelt)
                    .map(be -> (ConveyorBelt) be)
                    .findFirst();

            if (conveyorOpt.isEmpty()) {
                continue;
            }

            ConveyorBelt conveyor = conveyorOpt.get();
            ConveyorBeltDirection dir = conveyor.getDirection();

            Player player = (Player) playerPos.getBoardElement();
            Board board = space.getBoard();
            Space newSpace = checkEndedMoveOnConveyorBelt(board, player, space.getX(), space.getY());

            // turn conveyor
            if (isTurnDirection(dir)) {

                player.setHeading(applyTurn(player.getHeading(), dir));

                createNewBoardElementPositionFromPreviousSpaceState(
                    playerPos,
                    newSpace,
                    playerPos.getRoundNo(),
                    cardIndex+0.5,
                    null,
                    round
                );

                effects.add(new ConveyorEffect(
                        playerId,
                        space,      // same space
                        true,
                        conveyor
                ));
                continue;
            }
            //movement conveyors
            // MOVEMENT conveyor
            if (newSpace != null && !newSpace.equals(space)) {

                effects.add(new ConveyorEffect(
                        playerId,
                        newSpace,
                        false,
                        conveyor
                ));

                createNewBoardElementPositionFromPreviousSpaceState(
                    playerPos,
                    newSpace,
                    playerPos.getRoundNo(),
                    cardIndex+0.5,
                    null,
                    round
                );
            }
        }
        return effects;
    }

}
