package com.group_e.roborally.services;

import java.util.List;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.User;
import com.group_e.roborally.model.GameStatus;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.repositories.GameRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
public class GameService {

    @Autowired
    private GameRepo gameRepo;
    @Autowired
    private UserService userService;
    private static final Logger logger = LoggerFactory.getLogger(GameService.class);

    public Game createGame(UUID userId, String name, int width, int height, int numberOfPlayers) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, width, height, numberOfPlayers);
            var board = game.getBoard();

            board.setGame(game);
            game.setBoard(board);

            gameRepo.save(game);
            return game;
        }
        catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public Game startTheGame(UUID userId, UUID gameId) {
        logger.info("Attempting to start game with ID: {}", gameId);
        var game = gameRepo.findById(gameId).orElseThrow(() -> {
            logger.error("Game not found with ID: {}", gameId);
            return new RuntimeException("Game not found with ID: " + gameId);
        });

        if (!game.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Only the owner can start the game");
        }

        if (game.getPlayers().size() < 2) {
            throw new RuntimeException("Not enough players to start the game");
        }

        game.setStatus(GameStatus.IN_PROGRESS);
        Round firstRound = new Round(game, 1, Instant.now());
        game.getRounds().add(firstRound);
        game.setStartedAt(Instant.now()); // Set the start time of the game

        // Save the updated game state
        gameRepo.save(game);

        return game;

    }

    public List<Game> getAllGames() {
        return gameRepo.findAll();
    }

    public boolean playerCanJoinGame(Game game) {
        return game.getBoard().getAllPlayers().size() < game.getNumberOfPlayers();
    }

    public void joinGame(User user, Game game, String color) {
        if(game.getId()==null)throw new IllegalStateException("Game does not exist!");
        if(!playerCanJoinGame(game))throw new IllegalStateException("Game is full!");
//        Add unit test and check if color exists

        Player player = new Player(game.getBoard(), color, user.getId().toString(), user);
        game.getBoard().addPlayer(player);
    }
}
