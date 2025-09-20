package com.group_e.roborally.services;

import java.util.List;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Objects;
import java.util.UUID;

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

    public Game createGame(UUID userId, String name, int width, int height, int numberOfPlayers) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, width, height, numberOfPlayers);

            gameRepo.save(game);

            var board = boardService.createBoardForTheGame(game, width, height);
            board.initColourSlots(numberOfPlayers);
            board.setGame(game);
            game.setBoard(board);

            user.addGame(game);
            userRepo.save(user);

            Player newPLayer = new Player(user.getNickName(), user);
            newPLayer.setBoard(board);
            board.assignPlayerToFreeSlot(newPLayer);
            playerService.createPlayer(newPLayer);


            var freeSpace = playerPositionService.getFreeSpaceOnBoard(board);
            playerPositionService.addPlayerToPosition(newPLayer, freeSpace, 1, 1, board);

            return gameRepo.save(game);
        }
        catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public Game startGame(UUID userId, UUID gameId) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));

        if (!Objects.equals(game.getOwner().getId(), userId)) {
            throw new RuntimeException("Only the owner can start the game");
        }

        // Domain decides if it can start (LOBBY, players >= 2, capacity, etc.)
//        boolean started = game.start(game.getOwner());
//        if (!started) {
//            throw new RuntimeException("Game cannot be started in its current state");
//        }

        return gameRepo.save(game);

    }

    public List<Game> getAllGames() {
        return gameRepo.findAll();
    }

    public List<Player> getAllPlayersInGame(UUID gameId) {
        var game = gameRepo.findById(gameId).get();
        var allPlayers = playerService.getAllPlayersInGame(game.getBoard());
        return allPlayers;
    }

//    public List<Player> getAllPlayersInTheGame(UUID gameId) {
//
//    }
//    public boolean playerCanJoinGame(Game game) {
//        return game.getBoard().getAllPlayers().size() < game.getNumberOfPlayers();
//    }

//    public void joinGame(User user, Game game, Colour colour) {
//        if(game.getId()==null)throw new IllegalStateException("Game does not exist!");
//        if(!playerCanJoinGame(game))throw new IllegalStateException("Game is full!");
////        Add unit test and check if color exists
//
//        Player player = new Player(user.getId().toString(), user);
//
//        game.getBoard().addPlayer(player, colour);
//
//    }
}
