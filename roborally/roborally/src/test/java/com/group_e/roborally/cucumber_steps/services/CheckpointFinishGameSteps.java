package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.en.*;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.mockito.Mockito;
import static org.mockito.Mockito.verify;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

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
    Player player1;
    Player player2;
    Player reloaded1;
    Player reloaded2;

    List<Checkpoint> checkpoints;

    @Given("game is created with 2 players and the game is started")
    public void gameIsCreated() {
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");

        game = gameService.createGame(host.getId(), "RandomGame", 2, BoardType.RISKY_CROSSING);
        gameService.joinGame(guest, game, null);

        board = game.getBoard();

        player1 = (Player) board.getElements().stream().filter(e -> e instanceof Player).toList().get(0);
        player2 = (Player) board.getElements().stream().filter(e -> e instanceof Player).toList().get(1);

        checkpoints = board.getElements().stream()
                .filter(e -> e instanceof Checkpoint)
                .map(e -> (Checkpoint) e)
                .sorted((a, b) -> Integer.compare(a.getNumber(), b.getNumber()))
                .toList();
    }

    // -------- SCENARIO 1 --------
    @When("both players move to checkpoint 1")
    @Transactional // because the boardElementPositionService.setElementOnPosition is also transactional
    public void bothPlayersMoveToCheckpoint1() {
        Checkpoint cp1 = checkpoints.get(0);
        Space space = boardElementService.getCheckpointSpace(board, cp1);

        boardElementPositionService.setElementOnPosition(board, player1, space.x, space.y, 1, 1, Command.LEFT, null);
        boardElementPositionService.setElementOnPosition(board, player2, space.x, space.y, 1, 1, Command.LEFT, null);

        reloaded1 = playerService.getPlayerById(player1.getId());
        reloaded2 = playerService.getPlayerById(player2.getId());
    }

    @Then("both players have collected checkpoint 1")
    @Transactional
    public void bothPlayersCollectedCP1() {


        assertEquals(1, reloaded1.getNextCheckpoint()-1);
        assertEquals(1, reloaded2.getNextCheckpoint()-1);
    }

    @When("the first player moves to checkpoint 2")
    public void firstPlayerMovesToCheckpoint2() {
        Checkpoint cp2 = checkpoints.get(1);
        Space space = boardElementService.getCheckpointSpace(board, cp2);

        boardElementPositionService.setElementOnPosition(board, player1, space.x, space.y, 1, 1, Command.LEFT, null);
    }

    @Then("that player wins the game")
    public void thatPlayerWins() {
        assertTrue(player1.getNextCheckpoint() > checkpoints.size());
    }

    // -------- SCENARIO 2 --------
    @When("the first player moves to checkpoint 2 without collecting checkpoint 1")
    public void playerMovesToCheckpoint2WithoutCP1() {
        Checkpoint cp2 = checkpoints.get(1);
        Space space = boardElementService.getCheckpointSpace(board, cp2);

        boardElementPositionService.setElementOnPosition(board, player1, space.x, space.y, 1, 1, Command.LEFT, null);
    }

    @Then("the player should still have zero collected checkpoints")
    public void playerStillHasZeroCheckpoints() {
        Player reloaded = playerService.getPlayerById(player1.getId());

        assertEquals(1, reloaded.getNextCheckpoint());
    }

    // -------- SCENARIO 3 --------
    @Before
    public void initWsSpy() {
        wsSpy = Mockito.mock(WSService.class);
        ReflectionTestUtils.setField(boardElementService, "wsService", wsSpy);
    }

    @Then("the websocket announces the winner")
    public void verifyWebsocketWinner() {
        verify(wsSpy, Mockito.atLeastOnce())
                .winnerSelected(Mockito.eq(game.getId()), Mockito.anyString());
    }

    @After
    public void cleanup() {
        if (host != null) userService.removeUser(host);
        if (guest != null) userService.removeUser(guest);
    }
}
