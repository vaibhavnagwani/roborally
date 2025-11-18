package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.en.*;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.mockito.Mockito;
import static org.mockito.Mockito.verify;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.UUID;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class CheckpointFinishGameSteps {

    @Autowired private GameService gameService;
    @Autowired private UserService userService;
    @Autowired private BoardElementPositionService boardElementPositionService;
    @Autowired private BoardElementService boardElementService;
    @Autowired private PlayerService playerService;
    @Autowired private WSService wsService;
    private WSService wsSpy;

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
    public void gameIsCreated() {
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");

        game = gameService.createGame(host.getId(), "RandomGame", 2, BoardType.RISKY_CROSSING);

        gameService.joinGame(guest, game, null);

        board = game.getBoard();
    }

    // ----------- SCENARIO 1 -----------s
    @When("a player finishes a move on a checkpoint space")
    public void movePlayerToOneCheckpoint() {
        randomCheckpointSpace = board.getSpaces().stream().filter(r -> r.getSpaceType() == SpaceType.CHECKPOINT).findFirst().get();
        randomPlayerFromBoard = board.getElements().stream().filter(p -> p instanceof Player).findFirst().get();

        playerId = randomPlayerFromBoard.getId();

        boardElementPositionService.setElementOnPosition(board, randomPlayerFromBoard, randomCheckpointSpace.x, randomCheckpointSpace.y, 1, 1);
    }

    @And("there is a checkpoint on the checkpoint space")
    public void verifyCheckpointExists() {
        checkpoint = boardElementService.getElementOnPosition(board, randomCheckpointSpace.x, randomCheckpointSpace.y);
        assertNotNull(checkpoint);
    }

    @Then("the player collects the checkpoint space")
    public void verifyCollected() {
        assertTrue(!((Player) randomPlayerFromBoard).getCheckpoints().isEmpty());
    }

    @And("the checkpoint cannot be collected again on that space")
    public void verifyCannotRecollect() {
        randomPlayerFromBoard = playerService.getPlayerById(playerId);
        var checkpoint = ((Player)randomPlayerFromBoard).getCheckpoints().get(0);
        assertTrue(checkpoint.isReached());
    }

    // ----------- SCENARIO 2 -----------
    @When("the player collects all checkpoints one by one")
    public void collectAllCheckpoints() {
        randomPlayerFromBoard = board.getElements().stream()
                .filter(e -> e instanceof Player)
                .findFirst()
                .get();

        playerId = randomPlayerFromBoard.getId();
        randomPlayer = (Player) randomPlayerFromBoard;

        List<Checkpoint> checkpoints = board.getElements().stream()
                .filter(e -> e instanceof Checkpoint)
                .map(e -> (Checkpoint) e)
                .sorted((a, b) -> Integer.compare(a.getNumber(), b.getNumber()))
                .toList();

        for (Checkpoint cp : checkpoints) {
            randomPlayer = playerService.getPlayerById(playerId);
            Space space = boardElementService.getCheckpointSpace(board, cp);

            boardElementPositionService.setElementOnPosition(
                    board,
                    randomPlayer,
                    space.x,
                    space.y,
                    1,
                    1
            );
        }
    }

    @Then("the game ends with that player as the winner")
    public void verifyWinner() {
        assertEquals(0, board.getCheckpointNo());
    }

    // ----------- SCENARIO 3 -----------
    @Before
    public void initWsSpy() {
        wsSpy = Mockito.mock(WSService.class);
        ReflectionTestUtils.setField(boardElementService, "wsService", wsSpy);
    }

    @Then("the websocket announces the winner")
    public void verifyWebsocketWinner() {
        verify(wsSpy, Mockito.atLeastOnce())
                .winnerSelected(Mockito.eq(game.getId()), Mockito.anyList());
    }


    @After
    public void cleanup() {
        if (host != null) userService.removeUser(host);
        if (guest != null) userService.removeUser(guest);
    }
}
