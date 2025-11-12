package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.LobbyService;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.UUID;

import static com.group_e.roborally.model.Colour.RED;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class LobbySteps {


    private User host;

    @Autowired
    private UserService userService;

    @Autowired
    private GameService gameService;

    @Autowired
    private LobbyService lobbyService;

    Game game;
    User guest;
    @Given("a registered user with name {string}")
    public void aRegisteredUserWithNickname(String arg0) {
        host = userService.createUser("hostuser", "hashedPassword123", arg0);

    }

    @And("a registered user with name different name {string}")
    public void aRegisteredUserWithNameDifferentName(String arg0) {
        guest = userService.createUser("guestuser", "hashedPassword123", arg0);
    }

    @When("I create a new game with the name {string}")
    public void iCreateANewGame(String arg0) {
        game = gameService.createGame(host.getId(), arg0, 4, BoardType.RISKY_CROSSING);
    }

    @Then("The lobby is created with given host name {string}")
    public void theLobbyIsCreatedWithGivenHostName(String arg0) {

        UUID lobbyId = game.getLobby().getId();
        assertNotNull(lobbyId, "Lobby should exist in game");

    }

    @When("a user with name {string} joins the game lobby with name {string}")
    @Transactional
    public void aUserWithNameJoinsTheGameLobbyWithName(String arg0, String arg1) {
        Game managedGame = gameService.getGameById(this.game.getId());
        List<Colour> availableColours = gameService.getAvailableColours(managedGame);
        var pickedColour = availableColours.stream().findFirst().get();
        gameService.joinGame(guest, managedGame, pickedColour);
        // Refresh the local 'game' instance to reflect the changes for subsequent steps
        this.game = gameService.getGameById(this.game.getId());

    }

    @Then("The lobby has {int} players")
    public void theLobbyHasPlayers(int arg0) {
        //int playerCount = lobbyService.getPlayersInLobby(game.getLobby().getId()).size();
        List<Player> players = game.getLobby().getPlayers();
        assertEquals(arg0, players.size(), "Lobby should have the correct number of players");
    }





    @After
    @Transactional
    public void removeNewlyCreatedUser() {
        // Clean up the game first to avoid constraint violations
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

        // Clean up users
        if (host != null) {
            userService.removeUser(host);
            host = null;
        }
        if (guest != null) {
            userService.removeUser(guest);
            guest = null;
        }
    }



}
