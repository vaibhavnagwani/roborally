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
        List<Colour> availableColours = gameService.getAvailableColours(game);
        var pickedColour = availableColours.stream().findFirst().get();
        gameService.joinGame(guest, game, pickedColour);
        game = gameService.getGameById(game.getId()); // Refresh the game entity

    }

    @Then("The lobby has {int} players")
    public void theLobbyHasPlayers(int arg0) {
        //int playerCount = lobbyService.getPlayersInLobby(game.getLobby().getId()).size();
        List<Player> players = game.getLobby().getPlayers();
        assertEquals(arg0, players.size(), "Lobby should have the correct number of players");
    }




    @After
    public void removeNewlyCreatedUser() {
        if (host != null) {
            userService.removeUser(host);
            host = null;
        }
        if(game != null) {
            gameService.deleteGame(game);
            game = null;
        }
    }



}
