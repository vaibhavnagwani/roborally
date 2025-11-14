package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
//import com.group_e.roborally.services.*;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.BoardElementPositionService;
import com.group_e.roborally.services.BoardElementService;
import com.group_e.roborally.services.PlayerService;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.beans.factory.annotation.Autowired;
import com.group_e.roborally.config.CucumberSpringConfig;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
public class EnergyCubeSteps {
    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired
    private BoardElementService boardElementService;
    @Autowired
    private PlayerService playerService;

    User host;
    User guest;
    Game game;
    Board board;
    BoardElement randomPlayerFromBoard;
    BoardElement energyCube;
    Space randomEnergySpace;
    UUID playerId;
    Player randomPlayer;

    @Given("a game is created with 2 players and the game is started")
    public void gameCreatedWithTwoPLayers(){
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");

        game = gameService.createGame(host.getId(), "RandomGame", 2, BoardType.RISKY_CROSSING);

        gameService.joinGame(guest, game, null);

        board = game.getBoard();
    }

    @When("a player finishes a move on a energy space")
    public void aPlayerFinishesAMoveOnAEnergySpace() {
        randomEnergySpace = board.getSpaces().stream().filter(r -> r.getSpaceType() == SpaceType.ENERGY).findFirst().get();
        randomPlayerFromBoard = board.getElements().stream().filter(p -> p instanceof Player).findFirst().get();

        playerId = randomPlayerFromBoard.getId();

        boardElementPositionService.setElementOnPosition(board, randomPlayerFromBoard, randomEnergySpace.x, randomEnergySpace.y, 1, randomPlayer, 1);
    }

    @And("there is an energy cube on the energy space")
    public void thereIsAnEnergyCubeOnTheEnergySpace() {
        energyCube = boardElementService.getElementOnPosition(board, randomEnergySpace.x, randomEnergySpace.y);
        assertNotNull(energyCube);
    }

    @Then("the player collects the energy space")
    public void thePlayerCollectTheEnergySpace() {
        assertTrue(!((Player) randomPlayerFromBoard).getEnergyCubes().isEmpty());
    }

    @And("the energy cube cannot be collected again on that space")
    public void theEnergCubeCannotBeCollectedAgainOnThatSpace() {
        randomPlayerFromBoard = playerService.getPlayerById(playerId);
        var energyCube = ((Player)randomPlayerFromBoard).getEnergyCubes().get(0);
        assertTrue(energyCube.isTaken());
    }
}
