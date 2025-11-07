package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.transaction.annotation.Transactional;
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

    @Given("a game is existing with {int} players")
    public void a_game_exists_with_players(Integer numberOfPlayers) {
        String uniqueOwnerName = "owner_" + UUID.randomUUID();
        User owner = userService.createUser(uniqueOwnerName, "password", uniqueOwnerName);
        game = gameService.createGame(owner.getId(), "apiTestGame", 6, 6, numberOfPlayers);

        players = gameService.getAllPlayersInGame(game.getId());
        while (players.size() < numberOfPlayers) {
            String uniqueUsername = "user" + (players.size() + 1) + "_" + UUID.randomUUID();
            User u = userService.createUser(uniqueUsername, "password", uniqueUsername);
            gameService.joinGame(u, game, null);
            players = gameService.getAllPlayersInGame(game.getId());
        }

        assertEquals(numberOfPlayers.intValue(), players.size());
    }

    @And("the game started")
    public void the_game_has_started() {
        game = gameService.startGame(game.getOwner().getId(), game.getId());
        assertEquals(GameStatus.IN_PROGRESS, game.getStatus());
    }

    @And("the game has an active round in the Programming phase")
    public void the_game_has_an_active_round_in_the_programming_phase() {
        latestRound = game.getRounds().getLast();
        latestRound.setActive(true);
        latestRound.setPhase(Phase.PROGRAMMING);
        for (Player p : players)
            playerMatService.createMatForRoundIfNotExists(p.getId(), latestRound);
    }

    @And("each player has {int} prog cards selected for the round")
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

    @Transactional
    @And("all players play their selected prog cards")
    public void all_players_play_their_selected_programming_cards() {
        for (Player player : players) {
            List<Command> selectedCards = new ArrayList<>();
            player.setHeading(Heading.SOUTH);
            for(int i = 0; i < 3; i++){ selectedCards.add(Command.FORWARD); }
            PlayerMat mat = playerMatService.setSelectedCards(
                    player.getId(),
                    latestRound,
                    selectedCards
            );
            // Fetch the player's latest board position (starting point)
            BoardElementPosition previousPosition = new BoardElementPosition();
            Space startSpace = new Space(game.getBoard(), 1, 1);
            previousPosition.setSpace(startSpace);

            // Execute each selected command and record the movement
            for (int cardIndex = 0; cardIndex < selectedCards.size(); cardIndex++) {
                Command cmd = selectedCards.get(cardIndex);
                BoardElementPosition newPosition = gameService.executeCardForAPlayerInRound(
                        mat, latestRound.getId(), cardIndex, game, previousPosition);

                movementService.recordMovement(
                        latestRound,
                        cmd,
                        previousPosition,
                        newPosition,
                        cardIndex + 1,
                        player.getName()
                );

                previousPosition = newPosition; // update position for next move
            }
        }
    }

    @When("the activation phase is started for the active round")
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
        try {
            if (game != null) gameService.deleteGame(game);
        } catch (Exception e) {
            System.err.println("⚠️ Cleanup warning: " + e.getMessage());
        }

        if (players != null) {
            for (Player p : players) {
                try {
                    if (p.getUser() != null)
                        userService.removeUser(p.getUser());
                } catch (Exception ignored) {}
            }
        }
    }
}
