package com.group_e.roborally.services;

import java.time.Instant;
import java.util.*;


import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.*;
import com.group_e.roborally.services.factories.BoardFactoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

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

    private final RoundService roundService;
    @Autowired
    private BoardRepo boardRepo;

    @Autowired
    private LobbyService lobbyService;

    @Autowired
    public GameService(@Lazy RoundService roundService) {
        this.roundService = roundService;
    }

    @Autowired
    private BoardFactoryService boardFactoryService;
    @Autowired
    private BoardElementRepo boardElementRepo;


    public Game createGame(UUID userId, String name, int numberOfPlayers, BoardType boardType) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, numberOfPlayers);
            game.setCreateTime(Instant.now());
            gameRepo.save(game);

            var board = boardFactoryService.createBoardOfType(game, boardType);

            board.initColourSlots(numberOfPlayers);
            board.setGame(game);
            game.setBoard(board);

            user.addGame(game);
            userRepo.save(user);

            Lobby lobby = new Lobby();
            lobby.setMaxPlayers(numberOfPlayers);
            lobby.setGame(game);
            lobby.setStatus(LobbyStatus.WAITING);
            lobbyService.createLobby(lobby);

            game.setLobby(lobby);

            joinGame(user, game, null);

            gameRepo.save(game);

            // Publish game created event after successful database commit
            wsService.gameCreated(game.getId(), game.getName(), game.getNumberOfPlayers(), user.getNickName());

            return game;
        }
        catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public Game createGameWithCustomBoard(UUID userId, String name, int numberOfPlayers, Board board) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, numberOfPlayers);
            game.setCreateTime(Instant.now());
            gameRepo.save(game);

            board.initColourSlots(numberOfPlayers);
            board.setGame(game);
            game.setBoard(board);

            user.addGame(game);
            userRepo.save(user);

            Lobby lobby = new Lobby();
            lobby.setMaxPlayers(numberOfPlayers);
            lobby.setGame(game);
            lobby.setStatus(LobbyStatus.WAITING);
            lobbyService.createLobby(lobby);

            game.setLobby(lobby);

            joinGame(user, game, null);

            gameRepo.save(game);
            return game;
        }
        catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public Game createGameWithCustomBoard(UUID userId, String name, int numberOfPlayers, Board board) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, numberOfPlayers);
            game.setCreateTime(Instant.now());
            gameRepo.save(game);

            board.initColourSlots(numberOfPlayers);
            board.setGame(game);
            game.setBoard(board);

            user.addGame(game);
            userRepo.save(user);

            Lobby lobby = new Lobby();
            lobby.setMaxPlayers(numberOfPlayers);
            lobby.setGame(game);
            lobby.setStatus(LobbyStatus.WAITING);
            lobbyService.createLobby(lobby);

            game.setLobby(lobby);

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
        game.getLobby().setStatus(LobbyStatus.IN_PROGRESS);

        var now = Instant.now();

        game.setCreateTime(now);

        //  Round firstRound = roundService.startRound(game, now);
        var firstRound = roundService.createRound(game.getId());
        game.addRound(firstRound);

        gameRepo.save(game);

        wsService.gameStatusChanged(gameId.toString(), GameStatus.IN_PROGRESS.toString());

        // Doing this to fire the event that a round changed its phase
        roundService.setRoundPhase(game.getId(), firstRound.getId(), Phase.PROGRAMMING);

        return game;
    }

    public List<Game> getAllGames() {
        return gameRepo.findAll();
    }

    public List<Player> getAllPlayersInGame(UUID gameId) {
        var game = gameRepo.findById(gameId).get();
        var allPlayers = playerService.getAllPlayersInGame(game.getBoard());
        return allPlayers;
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

        if (board.getElements() == null || board.getElements().isEmpty()) {
            throw new IllegalStateException("Board has no elements (gears) to assign starting positions!");
        }


        var availableGear = board.getElements().stream()
                .filter(e -> e instanceof Gear)                 // first ensure it's actually a Gear
                .map(e -> (Gear) e)                             // cast it
                .filter(g -> g.getAssignedPlayer() == null)     // now Gear methods are available
                .findFirst()
                .orElseThrow();

        Player newPlayer = new Player(user.getNickName(), user);
        newPlayer.setBoard(board);

        if(colour == null){
            board.assignPlayerToFreeSlot(newPlayer);
        }
        else{
            board.assignPLayerToColour(newPlayer, colour);
        }
        newPlayer = playerService.createPlayer(newPlayer);
        playerService.generateDeckForPlayer(newPlayer, game);

        lobbyService.joinLobby(game.getLobby(),newPlayer);
        //push the msg to websocket
        wsService.userJoinedLobby(game.getId(), user.getId(), user.getNickName());

        availableGear.setAssignedPlayer(newPlayer);
        boardElementRepo.save(availableGear);

        board.addElement(newPlayer);
        var newBoard = boardRepo.save(board);

        var gearPosition = board.getPositions().stream().filter(p -> p.getBoardElement()==availableGear).findFirst().get();

//        var freeSpace = playerPositionService.getFreeSpaceInTheStartingArea(board);
        playerPositionService.addPlayerToPosition(newPlayer, gearPosition.getSpace(), 0, 0, board);

        // Publish player joined event after successful database commit
        var updatedPlayerCount = getAllPlayersInGame(game.getId()).size();
        String playerColour = newPlayer.getColour() != null ? newPlayer.getColour().toString() : "UNASSIGNED";
        wsService.playerJoinedGame(game.getId(), user.getId(), user.getNickName(), playerColour, updatedPlayerCount, game.getNumberOfPlayers());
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
    public Optional<Game> getTheGameById(UUID gameId) {
        return gameRepo.findById(gameId);
    }

    public void deleteGame(Game game){
        gameRepo.delete(game);
    }

    public Game getStatus(UUID gameId) {
        return gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));
    }


    public Game endGame(UUID gameId, UUID userId) {
        Game game = gameRepo.findById(gameId).orElse(null);
        if(game != null && game.getOwner().getId().equals(userId)) {
            game.setStatus(GameStatus.FINISHED);
            game.getLobby().setStatus(LobbyStatus.FINISHED);
            gameRepo.save(game);
            wsService.gameStatusChanged(gameId.toString(), GameStatus.FINISHED.toString());

            // Publish game deleted event after successful database commit
            wsService.gameDeleted(gameId);
        }
        return game;
    }
}
