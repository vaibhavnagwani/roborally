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
import java.util.Optional;
import java.util.UUID;

import static com.group_e.roborally.model.Colour.YELLOW;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class LobbySteps {

    @Autowired
    private UserService userService;

    @Autowired
    private GameService gameService;

    @Autowired
    private LobbyService lobbyService;

    private User host;
    private User guest;
    private Game game;
    private Player playerToKick;
    private List<Player> players;

    @Given("a registered user with name {string}")
    public void aRegisteredUserWithNickname(String arg0) {
        host = userService.createUser("hostuser", "hashedPassword123", arg0);
    }

    @And("a registered user with name different name {string}")
    public void aRegisteredUserWithNameDifferentName(String arg0) {
        guest = userService.createUser("guestuser", "hashedPassword123", arg0);
    }

    @When("I create a new game with the name {string}")  // ✅ Only ONE annotation
    public void iCreateANewGame(String arg0) {
        game = gameService.createGame(host.getId(), arg0, 4, BoardType.RISKY_CROSSING);
    }

    @Then("The lobby is created with given host name {string}")
    public void theLobbyIsCreatedWithGivenHostName(String arg0) {
        game = gameService.getGameById(game.getId());
        UUID lobbyId = game.getLobby().getId();
        assertNotNull(lobbyId, "Lobby should exist in game");
    }

    @And("a user with name {string} joins the game lobby with name {string}")
    public void aUserWithNameJoinsTheGameLobbyWithName(String arg0, String arg1) {
        gameService.joinGame(guest, game, YELLOW);
        game = gameService.getGameById(game.getId());
    }

    @Then("The lobby has {int} players")
    public void theLobbyHasPlayers(int arg0) {
        game = gameService.getGameById(game.getId());
        List<Player> players = game.getLobby().getPlayers();
        assertEquals(arg0, players.size(), "Lobby should have the correct number of players");
    }

    @When("I kick the user with name {string} from the game lobby with name {string}")
    public void iKickTheUserWithNameFromTheGameLobbyWithName(String userName, String gameName) {
        game = gameService.getGameById(game.getId());

        Lobby lobby = game.getLobby();
        players = lobby.getPlayers();

        playerToKick = players.stream()
                .filter(player -> player.getUser().getUsername().equals(userName))
                .findFirst()
                .orElse(null);

        assertNotNull(playerToKick, "Player should exist in lobby");

        lobbyService.kickPlayerFromLobby(lobby.getId(), playerToKick.getId());


    }

    @Then("The player has been kicked and the lobby has {int} player")
    public void thePlayerHasBeenKickedAndTheLobbyHasPlayer(int expectedCount) {
       // game = Optional.ofNullable(gameService.getGameById(game.get().getId()));

        boolean playerStillExists = game.getLobby().getPlayers().stream()
                .anyMatch(player -> player.getUser().getUsername().equals(playerToKick.getUser().getUsername()));

        assertFalse(playerStillExists, "Player should have been kicked from the lobby");

        int playerCount = game.getLobby().getPlayers().size();
        assertEquals(expectedCount, playerCount,
                "Lobby should have " + expectedCount + " player(s)");
    }

    @After
    public void removeNewlyCreatedUser() {
        if (game != null) {
            try {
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
        if (guest != null) {
            userService.removeUser(guest);
            guest = null;
        }
    }
}