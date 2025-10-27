package com.group_e.roborally.services;

import java.sql.SQLOutput;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;


import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.UserRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Objects;
import java.util.UUID;

import static com.group_e.roborally.model.Command.*;

@Service
public class GameService {

    @Autowired
    private GameRepo gameRepo;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardService boardService;
    @Autowired
    private PlayerService playerService;
    @Autowired
    private PlayerPositionService playerPositionService;
    @Autowired
    private UserRepo userRepo;
    @Autowired
    private WSService wsService;
    @Autowired
    private RoundService roundService;
    @Autowired
    private PlayerMatService playerMatService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired
    private MovementService movementService;


    public Game createGame(UUID userId, String name, int width, int height, int numberOfPlayers) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, width, height, numberOfPlayers);
            game.setCreateTime(Instant.now());
            gameRepo.save(game);

            var board = boardService.createBoardForTheGame(game, width, height);

            boardService.addCheckpointsToBoard(board, 2);

            board.initColourSlots(numberOfPlayers);
            board.setGame(game);
            game.setBoard(board);

            user.addGame(game);
            userRepo.save(user);

            joinGame(user, game, null);

            gameRepo.save(game);
            return game;
        }
        catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public Game startGame(UUID userId, UUID gameId) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));

        if(game.getStatus() != GameStatus.LOBBY){
            throw new RuntimeException("Only lobby can start the game");
        }

        if (!Objects.equals(game.getOwner().getId(), userId)) {
            throw new RuntimeException("Only the owner can start the game");
        }

        var allPlayers = getAllPlayersInGame(gameId);

        if(allPlayers.size() < 2){
            throw new RuntimeException("At least two players needed to start the game");
        }

        game.setStatus(GameStatus.IN_PROGRESS);

        var now = Instant.now();

        game.setCreateTime(now);

        // Round firstRound = roundService.startRound(game, now);
        var firstRound = roundService.createRound(game.getId());
        game.addRound(firstRound);

        gameRepo.save(game);

        wsService.gameStatusChanged(gameId.toString(), GameStatus.IN_PROGRESS.toString());

        // Doing this to fire the event that a round changed its phase
        roundService.setRoundPhase(game.getId(), firstRound.getId(), Phase.PROGRAMMING);

        return game;
    }

    public List<Command> getCardDeckForAPlayer(){
        return playerMatService.getRandomCardsForAPlayer();
    }

    public List<Game> getAllGames() {
        return gameRepo.findAll();
    }

    public List<Player> getAllPlayersInGame(UUID gameId) {
        var game = gameRepo.findById(gameId).get();
        var allPlayers = playerService.getAllPlayersInGame(game.getBoard());
        return allPlayers;
    }

    public Player getPlayerById(UUID playerId) {
        return playerService.getPlayerById(playerId);
    }

    public void joinGame(User user, Game game, Colour colour) {
        var playersInGame = getAllPlayersInGame(game.getId());

        if(playersInGame.size() >= game.getNumberOfPlayers()){
            throw new RuntimeException("Player count exceeded maximum of " + game.getNumberOfPlayers());
        }

        if(game.getStatus() != GameStatus.LOBBY){
            throw new RuntimeException("Game no longer in LOBBY state!");
        }

        var board = game.getBoard();

        Player newPlayer = new Player(user.getNickName(), user);
        newPlayer.setBoard(board);

        if(colour == null){
            board.assignPlayerToFreeSlot(newPlayer);
        }
        else{
            board.assignPLayerToColour(newPlayer, colour);
        }
        playerService.createPlayer(newPlayer);

        var freeSpace = playerPositionService.getFreeSpaceInTheStartingArea(board);
        playerPositionService.addPlayerToPosition(newPlayer, freeSpace, 0, 0, board);

    }

    public List<Colour> getAvailableColours(Game game) {
        var board = game.getBoard();
        return board.getColourSlots().stream()
                .filter(PlayerColourMapping::isFree)
                .map(PlayerColourMapping::getColour)
                .toList();
    }

    public Game getGameById(UUID gameId) {
        return gameRepo.getReferenceById(gameId);
    }

    public void deleteGame(Game game){
        gameRepo.delete(game);
    }

    public Game getStatus(UUID gameId) {
        return gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));
    }

//    @Transactional
    public void submitSelectedCards(UUID gameId, UUID playerId, List<Command> selectedCards) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));

        Player player = playerService.getPlayerById(playerId);

        if (!player.getBoard().getGame().getId().equals(gameId))
            throw new RuntimeException("Player not part of this game");

        Round activeRound = roundService.getActiveRound(gameId);
        if (activeRound == null)
            throw new RuntimeException("No active round for this game");

        // Set selected cards and mark as submitted
        PlayerMat playerMat = playerMatService.setSelectedCards(playerId, activeRound, selectedCards);

        var allPlayers = getAllPlayersInGame(gameId);
        var allMats = playerMatService.getAllMatsForRound(activeRound);
        // when a player submits, there we create a playerMat and then set
        // the cards and submitted=true
        // allMats.size() == allPlayers.size(); we make sure each player has a mat
        boolean sameCount = allMats.size() == allPlayers.size();
        boolean everyoneSubmitted = allMats.stream().allMatch(PlayerMat::isSubmitted);

        if (sameCount && everyoneSubmitted) {
            roundService.setRoundPhase(gameId, activeRound.getId(), Phase.ACTIVATION);
            allMats.forEach(m -> m.setLocked(true));
            startActivationPhase(gameId);
        }

    }

//    @Transactional
    public void startActivationPhase(UUID gameId) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));

        Round latestRound = game.getRounds() == null || game.getRounds().isEmpty()
                ? null : game.getRounds().getLast();

        if (latestRound == null)
            throw new RuntimeException("No rounds found for game: " + gameId);

        if (!latestRound.isActive())
            throw new RuntimeException("Latest round is not active");

        latestRound.setPhase(Phase.ACTIVATION);

        List<Player> players = new ArrayList<>(getAllPlayersInGame(gameId));
        List<PlayerMat> allPlayerMats = playerMatService.getPlayerMatsForRound(latestRound.getId());

        Round previousRound = game.getRounds().size() > 1
                ? game.getRounds().get(game.getRounds().size() - 2)
                : null;

        for (int cardNumber = 0; cardNumber < 5; cardNumber++) {
            for (Player player : players) {
                UUID playerId = player.getId();
                PlayerMat mat = allPlayerMats.stream()
                        .filter(pm -> pm.getPlayer().getId().equals(playerId))
                        .findFirst()
                        .orElse(playerMatService.createMatForRoundIfNotExists(playerId, latestRound));

                UUID roundIdToUse = latestRound.getId();

                // Use previous round’s position for first step of a new round
                if (cardNumber == 0 && previousRound != null) {
                    roundIdToUse = previousRound.getId();
                }

                BoardElementPosition previousPos =
                        boardElementPositionService.getBoardElementPositionForASpecificRound(playerId, roundIdToUse);

                BoardElementPosition newPosition =
                        executeCardForAPlayerInRound(mat, latestRound.getId(), cardNumber, game, previousPos);
                movementService.sendPlayerMovement(gameId.toString(), latestRound.getRoundNumber(), player.getName(), previousPos, newPosition);
                movementService.recordPlayerMovement(latestRound.getRoundNumber(), player.getName(), previousPos, newPosition);
                System.out.println(newPosition);
            }
        }
        roundService.endRound(latestRound);
    }



//    @Transactional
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
            newPosition = boardElementPositionService.createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(),currentRoundNo, stepNumber);
        } else if (cmd == Command.RIGHT) {
            player.setHeading(player.getHeading().next());
            newPosition = boardElementPositionService.createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, stepNumber );
        } else if (cmd == Command.FORWARD || cmd == Command.FAST_FORWARD || cmd == Command.FF_FORWARD) {
            int movementSteps = 1;
            if (cmd == Command.FORWARD) movementSteps = 1;
            else if (cmd == Command.FAST_FORWARD) movementSteps = 2; // existing FAST_FORWARD kept as 2-step
            else if (cmd == Command.FF_FORWARD) movementSteps = 3; // new 3-step fast-forward
            Space targetSpace = computeTargetSpaceForPlayer(player, game.getBoard(), movementSteps, previousPosition);
            newPosition = boardElementPositionService.createNewBoardElementPositionFromPreviousSpaceState(previousPosition, targetSpace, currentRoundNo, stepNumber);
        } else {        // added else block so that it is easier for future command additions
            newPosition = boardElementPositionService.createNewBoardElementPositionFromPreviousSpaceState(previousPosition, previousPosition.getSpace(), currentRoundNo, stepNumber);
        }

//        boardElementPositionService.saveBoardElementPosition(newPosition);

        Movement movement = movementService.recordMovement(round, cmd, previousPosition, newPosition, stepNumber);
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
        return playerPositionService.getSpaceByCoords(board, targetX, targetY);
    }

    public Game endGame(UUID gameId, UUID userId) {
        Game game = gameRepo.findById(gameId).orElse(null);
        if(game != null && game.getOwner().getId().equals(userId)) {
            game.setStatus(GameStatus.FINISHED);
            gameRepo.save(game);
            wsService.gameStatusChanged(gameId.toString(), GameStatus.FINISHED.toString());
        }
        return game;
    }
}
