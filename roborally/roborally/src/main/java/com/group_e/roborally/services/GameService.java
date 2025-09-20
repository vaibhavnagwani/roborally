package com.group_e.roborally.services;

import java.util.List;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.GameRepo;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

@Service
public class GameService {

    @Autowired
    private GameRepo gameRepo;
    @Autowired
    private UserService userService;
    @Autowired
    private PlayerPositionService playerPositionService;

    public Game createGame(UUID userId, String name, int width, int height, int numberOfPlayers) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, width, height, numberOfPlayers);
            var board = game.getBoard();

            board.setGame(game);
            game.setBoard(board);

            user.addGame(game);

            gameRepo.save(game);

            // get the new player
            var players = game.getPlayers();
            Player singlePlayer = players.getFirst();

            user.addPlayer(singlePlayer);

            //get random space from the board
            var availableSpace = playerPositionService.getFreeSpaceOnBoard(board);
            playerPositionService.addPlayerToPosition(singlePlayer, availableSpace, 1, 1, board);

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

        if (!Objects.equals(game.getOwner().getId(), userId)) {
            throw new RuntimeException("Only the owner can start the game");
        }

        // Domain decides if it can start (LOBBY, players >= 2, capacity, etc.)
        boolean started = game.start(game.getOwner());
        if (!started) {
            throw new RuntimeException("Game cannot be started in its current state");
        }

        return gameRepo.save(game);

    }

    public List<Game> getAllGames() {
        return gameRepo.findAll();
    }

    public boolean playerCanJoinGame(Game game) {
        return game.getBoard().getAllPlayers().size() < game.getNumberOfPlayers();
    }

    public void joinGame(User user, Game game, Colour colour) {
        if(game.getId()==null)throw new IllegalStateException("Game does not exist!");
        if(!playerCanJoinGame(game))throw new IllegalStateException("Game is full!");
//        Add unit test and check if color exists

        Player player = new Player(game.getBoard(), user.getId().toString(), user);

            game.getBoard().addPlayer(player, colour);

    }
}
