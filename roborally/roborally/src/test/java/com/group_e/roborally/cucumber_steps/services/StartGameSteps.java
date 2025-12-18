package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import com.group_e.roborally.services.WSService;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import jakarta.transaction.Transactional;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.util.ReflectionTestUtils;


import java.util.List;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@SpringBootTest
public class StartGameSteps {

    User host;
    User guest;

    Player player;
    Game game;

    Board board;

    @Autowired
    private UserService userService;
    @Autowired
    private GameService gameService;

    // mock used for verification
    private WSService wsSpy;

    @Before
    public void initWsSpyAndInject() {
        wsSpy = Mockito.mock(WSService.class);
        // inject into the GameService instance (field name must match GameService's private field)
        ReflectionTestUtils.setField(gameService, "wsService", wsSpy);
    }

    @Given("a registered host user with name {string} exists")
    public void a_registered_host_user_with_name_exists(String string) {
        host = userService.createUser("hostuser", "hashedPassword123", string);
    }

    @And("the host has created a new game with the name {string}, dimensions {int} x {int}, and a maximum of {int} players using the GameService")
    public void theHostHasCreatedANewGameWithTheNameDimensionsXAndAMaximumOfPlayersUsingTheGameService(String arg0, int arg1, int arg2, int arg3) {
        game = gameService.createGame(host.getId(), arg0, arg3, BoardType.RISKY_CROSSING);
    }

    @And("the game has a player with the name {string}")
    public void theGameHasAPlayerWithTheName(String arg0) {
        var allPlayers = gameService.getAllPlayersInGame(game.getId());
        var existentPlayer = allPlayers.stream().filter(player -> player.getName().equals(arg0)).findFirst();
        assertNotNull(existentPlayer);
    }

    @And("a guest user exists")
    public void aGuestUserExists() {
        guest = userService.createUser("guestuser", "hashedPassword123", "Guest");
    }

    @And("the guest user has joined the game with an available colour")
    public void theGuestUserHasJoinedTheGame() {
        List<Colour> availableColours = gameService.getAvailableColours(game);

        var pickedColour = availableColours.stream().findFirst().get();

        gameService.joinGame(guest, game, pickedColour);
    }


    @When("the host starts the game")
    public void the_host_starts_the_game() {
        game = gameService.startGame(host.getId(), game.getId());

    }
    @Then("the game starts and status should be {string}")
    public void the_game_starts_and_status_should_be(String string) {
        assertTrue(game.getStatus() == GameStatus.IN_PROGRESS, "Game status should be IN_PROGRESS");
    }


    @And("the game has the first round")
    public void theGameHasTheFirstRound() {
        var gameRounds = game.getRounds();
        var firstRound = gameRounds.stream().findFirst().get();
        assertTrue(firstRound.getRoundNumber() == 1, "Game round should be 1");
    }

    @When("the host ends the game")
    public void theHostEndsTheGame() {
       game = gameService.endGame(game.getId(),host.getId());
    }

    @Then("the game status is finished")
    public void theGameStatusIsFinished() {
        assertTrue(game.getStatus() == GameStatus.FINISHED, "Game status should be FINISHED");
        verify(wsSpy, times(1)).gameStatusChanged(game.getId(), GameStatus.FINISHED.toString());
    }


    @After
    @Transactional
    public void removeNewlyCreatedUser() {
        if (game != null) {
            try {
                // Refresh the game entity to get the latest version before deleting
                Game gameToDelete = gameService.getGameById(game.getId());
                if (gameToDelete != null) {
                    gameService.deleteGame(gameToDelete);
                }
            } catch (Exception e) {
                System.err.println("Could not clean up game: " + e.getMessage());
            } finally {
                game = null;
            }
        }
        if (host != null) {
            userService.removeUser(host);
            host = null;
        }

    }


}
