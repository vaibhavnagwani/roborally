package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.junit.jupiter.api.Assumptions;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class ConveyorBeltSteps {
    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired private BoardElementService boardElementService;
    @Autowired private PlayerService playerService;

    User host;
    User guest;
    Game game;
    Board board;
    BoardElement randomPLayer;
    BoardElement energyCube;
    Space randomSouthConveyorBeltSpace;
    UUID playerId;

    BoardElementPosition previousPlayerPosition;
    BoardElementPosition currentPlayerPosition;

    @Given("some game is created with 2 players and the game is started")
    public void someGameCreatedWithTwoPLayers(){
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");

        game = gameService.createGame(host.getId(), "RandomGame", 2, BoardType.RISKY_CROSSING);

        gameService.joinGame(guest, game, null);

        board = game.getBoard();
    }
    @When("a player finishes a move on a {string} conveyor belt")
    public void aPlayerFinishesAMoveOnAConveyorBelt(String direction) {

        ConveyorBeltDirection beltDirection;
        try {
            beltDirection = ConveyorBeltDirection.valueOf(direction.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid conveyor belt direction: " + direction);
        }

        var conveyorOpt = board.getElements()
                .stream()
                .filter(e -> e instanceof ConveyorBelt cb && cb.getDirection() == beltDirection)
                .findAny();

        // ✅ If this conveyor doesn't exist on the board, skip the entire scenario
        Assumptions.assumeTrue(conveyorOpt.isPresent(),
                "Skipping test because conveyor belt " + beltDirection + " does not exist on this board");

        ConveyorBelt conveyor = (ConveyorBelt) conveyorOpt.get();

        BoardElementPosition conveyorPos =
                boardElementPositionService.getCurrentPositionForBoardElement(conveyor.getId());

        randomPLayer = (Player) board.getElements()
                .stream()
                .filter(e -> e instanceof Player)
                .findAny()
                .orElseThrow(() -> new RuntimeException("No player found"));

        playerId = randomPLayer.getId();

        previousPlayerPosition = conveyorPos;

        currentPlayerPosition = boardElementPositionService.setElementOnPosition(
                board,
                randomPLayer,
                conveyorPos.getSpace().x,
                conveyorPos.getSpace().y,
                1,
                1
        );
    }


    @Then("the player is moved one cell to the {word}")
    public void the_player_moved_one_cell_to_direction(String direction) {
        var newPos = boardElementPositionService.getCurrentPositionForBoardElement(playerId);
        int dy = newPos.getSpace().y - previousPlayerPosition.getSpace().y;
        int dx = newPos.getSpace().x - previousPlayerPosition.getSpace().x;

        switch (direction.toUpperCase()) {
            case "SOUTH" -> assertEquals(1, dy);
            case "NORTH" -> assertEquals(-1, dy);
            case "EAST"  -> assertEquals(1, dx);
            case "WEST"  -> assertEquals(-1, dx);
            default -> fail("Unknown direction in test: " + direction);
        }
    }

    @Then("the player is moved two cells to the {string}")
    public void thePlayerIsMovedTwoCellsToThe(String direction) {
        var newPos = boardElementPositionService.getCurrentPositionForBoardElement(playerId);
        int dy = newPos.getSpace().y - previousPlayerPosition.getSpace().y;
        int dx = newPos.getSpace().x - previousPlayerPosition.getSpace().x;

        switch (direction.toUpperCase()) {
            case "SOUTH" -> assertEquals(2, dy);
            case "NORTH" -> assertEquals(-2, dy);
            case "EAST"  -> assertEquals(2, dx);
            case "WEST"  -> assertEquals(-2, dx);
            default -> fail("Unknown direction in test: " + direction);
        }

    }
    @And("the player heading is {string}")
    public void thePlayerHeadingIs(String expectedHeading) {

        // Convert expected heading from feature file to Heading enum
        Heading expected = Heading.valueOf(expectedHeading.toUpperCase());

        var playerOnPosition = (Player) currentPlayerPosition.getBoardElement();

        // Cast because randomPLayer is declared as BoardElement
//        Player player = (Player) randomPLayer;

        assertEquals(expected, playerOnPosition.getHeading());
    }
}
