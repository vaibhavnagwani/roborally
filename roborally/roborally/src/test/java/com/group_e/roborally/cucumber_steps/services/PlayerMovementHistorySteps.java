package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.RoundService;
import com.group_e.roborally.controllers.MovementController;
import com.group_e.roborally.dtos.StructuredMovementStepDTO;
import io.cucumber.java.en.Then;
import org.junit.jupiter.api.Assertions;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.UUID;

@SpringBootTest
public class PlayerMovementHistorySteps {

    @Autowired
    private GameService gameService;

    @Autowired
    private RoundService roundService;

    @Autowired
    private MovementController movementController;

    @Then("a player should be able to see all other players' movements")
    public void a_player_should_be_able_to_see_all_other_players_movements() {

        // 1. Fetch the game directly from DB
        List<Game> games = gameService.getAllGames();
        Assertions.assertFalse(games.isEmpty(), "No game found in database");

        Game game = games.get(0);
        UUID gameId = game.getId();

        // 2. Fetch the latest round for this game
        List<Round> rounds = roundService.getGameRounds(gameId);
        Assertions.assertFalse(rounds.isEmpty(), "No rounds found for this game");

        Round latestRound = rounds.getLast();

        // 3. Call movement history endpoint
        List<StructuredMovementStepDTO> response =
                movementController.getMovementHistory(latestRound.getId());

        System.out.println("Movement history response: " + response);

        // 4. Assertions
        Assertions.assertNotNull(response, "Expected non-null response");
        Assertions.assertFalse(response.isEmpty(), "Expected at least one movement step");

        // Check each movement step has valid data
        for (StructuredMovementStepDTO step : response) {
            Assertions.assertNotNull(step.command(), "Command should not be null");
            Assertions.assertNotNull(step.heading(), "Heading after should not be null");
            Assertions.assertNotNull(step.from(), "From position should not be null");
            Assertions.assertNotNull(step.to(), "To position should not be null");
            Assertions.assertTrue(step.stepNumber() >= 0, "Step number should be non-negative");
        }
    }
}
