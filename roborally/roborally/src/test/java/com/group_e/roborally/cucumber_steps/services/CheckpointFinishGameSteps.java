package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import io.cucumber.java.After;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class CheckpointFinishGameSteps {
    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired private BoardElementService boardElementService;
    @Autowired private PlayerService playerService;

    User host;
    User guest;
    Game game;
    Board board;
    BoardElement randomPlayerFromBoard;
    BoardElement checkpoint;
    Space randomCheckpointSpace;
    UUID playerId;
    Player randomPlayer;

    @Given("game is created with 2 players and the game is started")
    public void gameIsCreatedWithTwoPLayers(){
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");

        game = gameService.createGame(host.getId(), "RandomGame", 2, BoardType.RISKY_CROSSING);

        gameService.joinGame(guest, game, null);

        board = game.getBoard();
    }

    @When("a player finishes a move on a checkpoint space")
    public void aPlayerFinishesAMoveOnACheckpointSpace() {
        System.out.println("DEBUG: Board = " + board);

        randomCheckpointSpace = board.getSpaces().stream().filter(r -> r.getSpaceType() == SpaceType.CHECKPOINT).findFirst().get();
        randomPlayerFromBoard = board.getElements().stream().filter(p -> p instanceof Player).findFirst().get();

        playerId = randomPlayerFromBoard.getId();

        boardElementPositionService.setElementOnPosition(board, randomPlayerFromBoard, randomCheckpointSpace.x, randomCheckpointSpace.y, 1, randomPlayer, 1);
    }

    @And("there is a checkpoint on the checkpoint space")
    public void thereIsACheckpointOnTheCheckpointSpace() {
        checkpoint = boardElementService.getElementOnPosition(board, randomCheckpointSpace.x, randomCheckpointSpace.y);
        assertNotNull(checkpoint);
    }

    @Then("the player collects the checkpoint space")
    public void thePlayerCollectTheCheckpointSpace() {
        assertFalse(((Player) randomPlayerFromBoard).getCheckpoints().isEmpty());
    }

    @And("the checkpoint cannot be collected again on that space")
    public void theCheckpointCannotBeCollectedAgainOnThatSpace() {
        randomPlayerFromBoard = playerService.getPlayerById(playerId);
        var energyCube = ((Player)randomPlayerFromBoard).getCheckpoints().get(0);
        assertTrue(energyCube.isReached());
    }

    @And("the player has collected all checkpoints")
    public void thePlayerHasCollectedAllCheckpoints() {
        List<Checkpoint> checkpoints = board.getElements().stream()
                .filter(e -> e instanceof Checkpoint)
                .map(e -> (Checkpoint) e)
                .toList();

        System.out.println("CHECKPOINT SPACES COUNT = " +
                board.getSpaces().stream()
                        .filter(s -> s.getSpaceType() == SpaceType.CHECKPOINT)
                        .count()
        );

        randomPlayerFromBoard = board.getElements().stream()
                .filter(p -> p instanceof Player)
                .findFirst()
                .get();

        for (Checkpoint cp : checkpoints) {
            Space space = boardElementService.getCheckpointSpace(board, cp);

            boardElementPositionService.setElementOnPosition(
                    board,
                    randomPlayerFromBoard,
                    space.x,
                    space.y,
                    1,
                    (Player) randomPlayerFromBoard,
                    1
            );
        }

        Player updatedPlayer = playerService.getPlayerById(playerId);
        assertEquals(checkpoints.size(), updatedPlayer.getCheckpoints().size());
    }

    @And("the game ends with that player as the winner")
    public void theGameEndsWithThatPlayerAsTheWinner() {
        assertEquals(game.getStatus(), GameStatus.FINISHED);
    }

    @After
    public void cleanUp() {
        if (host != null) {
            userService.removeUser(host);
            host = null;
        }
        if (guest != null) {
            userService.removeUser(guest);
            guest = null;
        }
        if (game != null) {
            gameService.deleteGame(game);
            game = null;
        }
        board = null;
        randomPlayerFromBoard = null;
        checkpoint = null;
        randomCheckpointSpace = null;
        randomPlayer = null;
    }
}
