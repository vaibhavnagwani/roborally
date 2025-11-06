package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.junit.jupiter.api.Assertions;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.DEFINED_PORT)
public class PlayerActionsSteps {
    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private PlayerMatService playerMatService;
    @Autowired
    private MovementService movementService;

    private Game game;
    private Round latestRound;
    private List<Player> players;

    private final RestTemplate restTemplate = new RestTemplate();

    @Given("game exists with {int} players")
    public void a_game_exists_with_players(Integer numberOfPlayers) {
        User owner = userService.createUser("owner", "password", "owner");
        game = gameService.createGame(owner.getId(), "apiTestGame", 6, 6, numberOfPlayers);

        players = gameService.getAllPlayersInGame(game.getId());
        while (players.size() < numberOfPlayers) {
            User u = userService.createUser("user" + (players.size() + 1), "password", "user");
            gameService.joinGame(u, game, null);
            players = gameService.getAllPlayersInGame(game.getId());
        }

        assertEquals(numberOfPlayers.intValue(), players.size());
    }

    @And("game has started")
    public void the_game_has_started() {
        game = gameService.startGame(game.getOwner().getId(), game.getId());
        assertEquals(GameStatus.IN_PROGRESS, game.getStatus());
    }

    @And("game has an active round in the Programming phase")
    public void the_game_has_an_active_round_in_the_programming_phase() {
        latestRound = game.getRounds().getLast();
        latestRound.setActive(true);
        latestRound.setPhase(Phase.PROGRAMMING);
        for (Player p : players)
            playerMatService.createMatForRoundIfNotExists(p.getId(), latestRound);
    }

    @And("each player has {int} programming cards selected for the round")
    public void each_player_has_programming_cards_selected_for_the_round(Integer cardCount) {
        Command[] allCommands = Command.values();
        Random random = new Random();

        for (Player p : players) {
            PlayerMat mat = playerMatService.createMatForRoundIfNotExists(p.getId(), latestRound);
            List<Command> cards = IntStream.range(0, cardCount)
                    .mapToObj(i -> allCommands[random.nextInt(allCommands.length)])
                    .collect(Collectors.toList());
            playerMatService.setSelectedCards(p.getId(), latestRound, cards);
        }
    }

    @When("activation phase is started for the active round")
    public void the_activation_phase_is_started_for_the_active_round() {
        gameService.startActivationPhase(game.getId());
    }

    @Then("I should be able to GET all players' movements from the API")
    public void i_should_be_able_to_get_all_players_movements_from_the_api() {
        int roundNumber = latestRound.getRoundNumber();
        String url = "http://localhost:8080/api/movement/movementHistory?roundNumber=" + roundNumber;

        @SuppressWarnings("unchecked")
        Map<String, Object> response = restTemplate.getForObject(url, Map.class);

        System.out.println("📦 API movement history for round " + roundNumber + ": " + response);
        assertNotNull(response, "Expected non-null API response");
        assertFalse(response.isEmpty(), "Expected movement history not to be empty for round " + roundNumber);
    }

    @After
    public void cleanup() {
        if (game != null) gameService.deleteGame(game);
        if (players != null) {
            for (Player p : players)
                if (p.getUser() != null)
                    userService.removeUser(p.getUser());
        }
    }
}
