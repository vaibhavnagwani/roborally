package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import com.group_e.roborally.controllers.MovementController;
import io.cucumber.java.en.Then;
import org.junit.After;
import org.junit.jupiter.api.Assertions;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.web.client.RestTemplate;
import java.util.*;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.DEFINED_PORT)
public class PlayerMovementHistorySteps {
    private final RestTemplate restTemplate = new RestTemplate();

    @Autowired
    private GameService gameService;
    @Autowired
    private MovementService movementService;
    @Autowired
    private MovementController movementController;

    private Game game;
    private Round latestRound;
    private static final Logger log = LoggerFactory.getLogger(PlayerMovementHistorySteps.class);

    @Then("a player should be able to see all other players' movements")
    public void a_player_should_be_able_to_see_all_other_players_movements() {
        Map<String, Object> response = movementController.getMovementHistory();

        System.out.println("Movement history response: " + response);

        Assertions.assertNotNull(response, "Expected non-null response map");
//        Assertions.assertTrue((int) response.get("movementCount") >= 0, "Movement count should be >= 0");
        Assertions.assertTrue(response.containsKey("players"), "Response missing 'players'");
        Assertions.assertTrue(response.containsKey("playerCount"), "Response missing 'playerCount'");
    }

    @After
    public void cleanup(){
        if (game != null){
            gameService.deleteGame(game);
        }
        game = null;
        latestRound = null;
    }
}