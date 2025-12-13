package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.Assumptions;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class ConveyorBeltSteps {
    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired private BoardElementService boardElementService;
    @Autowired private PlayerService playerService;
    @Autowired private RoundService roundService;
    @Autowired private MovementRepo movementRepo;

    User host;
    User guest;
    Game game;
    Board board;
    BoardElement hostPLayer;
    BoardElement guestPLayer;
    BoardElement energyCube;
    Space randomSouthConveyorBeltSpace;
    UUID hostPlayerId;

    BoardElementPosition previousPlayerPosition;
    BoardElementPosition currentPlayerPosition;

    BoardElementPosition newPosition;

    int cardIndex;
    UUID roundId;
    List<Movement> allMovementsInRound;

    Heading originaHeading;

    @Given("some game is created with 2 players and the game is started")
    public void someGameCreatedWithTwoPLayers(){
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");

        game = gameService.createGame(host.getId(), "RandomGame", 2, BoardType.RISKY_CROSSING);

        gameService.joinGame(guest, game, null);

        game = gameService.startGame(host.getId(), game.getId());

        board = game.getBoard();
        var allPlayers = gameService.getAllPlayersInGame(game.getId());

        hostPLayer = allPlayers
                .stream()
                .filter(e -> e.getUser().getId().equals(host.getId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No player found"));

        guestPLayer = allPlayers
                .stream()
                .filter(e -> e.getUser().getId().equals(guest.getId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No player found"));

        roundId = game.getRounds().get(0).getId();
    }

    @When("a player is positioned on a {string} conveyor belt")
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

        List<BoardElement> allBoardElements = board.getElements();

        hostPLayer = allBoardElements
                .stream()
                .filter(e -> e instanceof Player && ((Player) e).getUser().getId().equals(host.getId()))
                .findAny()
                .orElseThrow(() -> new RuntimeException("No player found"));

        hostPlayerId = hostPLayer.getId();

        previousPlayerPosition = conveyorPos;

        currentPlayerPosition = boardElementPositionService.setElementOnPosition(
                board,
                hostPLayer,
                conveyorPos.getSpace().x,
                conveyorPos.getSpace().y,
                1,
                1,
                Command.LEFT,
                null
        );
    }

    @And("the players have submitted non-moving cards for the round")
    @Transactional
    public void thePlayersHaveSubmittedTheirCardsForTheRound() {

        // ensures that the player stays in a given position when the round starts
//        List<Command> selectedCards = List.of(Command.LEFT, Command.LEFT, Command.RIGHT, Command.RIGHT, Command.LEFT);
        List<Command> selectedCards = List.of();// this is needed for the rotating conv belts
        cardIndex = 1;

        roundService.submitSelectedCards(game.getId(), hostPLayer.getId(), selectedCards, List.of());
        roundService.submitSelectedCards(game.getId(), guestPLayer.getId(), selectedCards, List.of());

//        allMovementsInRound = movementRepo.findAll().stream()
//                .filter(m -> m.getRound().getId().equals(roundId))
//                .sorted(Comparator.comparingDouble(Movement::getOrderInRound))
//                .toList();
    }


    @Then("the player is moved one cell to the {word}")
    public void the_player_moved_one_cell_to_direction(String direction) {

        allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingDouble(Movement::getOrderInRound))
                .toList();

        newPosition  = allMovementsInRound
                .stream()
                .filter(m -> m.getOrderInRound() == cardIndex+0.5).findFirst().get().getTo();

        int dy = newPosition.getSpace().y - previousPlayerPosition.getSpace().y;
        int dx = newPosition.getSpace().x - previousPlayerPosition.getSpace().x;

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

        allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingDouble(Movement::getOrderInRound))
                .toList();

        newPosition  = allMovementsInRound
                .stream()
                .filter(m -> m.getOrderInRound() == cardIndex+0.5).findFirst().get().getTo();

        int dy = newPosition.getSpace().y - previousPlayerPosition.getSpace().y;
        int dx = newPosition.getSpace().x - previousPlayerPosition.getSpace().x;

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

        allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingDouble(Movement::getOrderInRound))
                .toList();

        // Convert expected heading from feature file to Heading enum
        Heading expected = Heading.valueOf(expectedHeading.toUpperCase());

        newPosition  = allMovementsInRound
                .stream()
                .filter(m -> m.getOrderInRound() == cardIndex+0.5).findFirst().get().getTo();

        var playerOnPosition = (Player) newPosition.getBoardElement();

        // Cast because randomPLayer is declared as BoardElement
//        Player player = (Player) randomPLayer;

        Heading heading = playerOnPosition.getHeading();

        assertEquals(expected, heading);
//        ((Player) hostPLayer).setHeading(originaHeading);

    }

    @And("the player is turned to {string}")
    public void thePlayerHeadingIsTurnedDegreesTo(String arg1) {
        Heading playerHeading = ((Player) hostPLayer).getHeading();
        ConveyorBeltDirection direction = ConveyorBeltDirection.valueOf(arg1.toUpperCase());

        switch (playerHeading){
            case NORTH, SOUTH:
                if(direction == ConveyorBeltDirection.GO_WEST_TURN_SOUTH){
                    assertEquals(Heading.WEST, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_EAST_TURN_SOUTH) {
                    assertEquals(Heading.EAST, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_WEST_TURN_NORTH) {
                    assertEquals(Heading.WEST, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_EAST_TURN_NORTH) {
                    assertEquals(Heading.EAST, ((Player) hostPLayer).getHeading());
                }else if (direction == ConveyorBeltDirection.GO_SOUTH_TURN_EAST){
                    assertEquals(Heading.EAST, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_SOUTH_TURN_WEST) {
                    assertEquals(Heading.WEST, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_NORTH_TURN_EAST) {
                    assertEquals(Heading.EAST, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_NORTH_TURN_WEST) {
                    assertEquals(Heading.WEST, ((Player) hostPLayer).getHeading());
                } else {
                    fail("Player heading not turned correctly on conveyor belt");
                }
                break;
            case EAST, WEST:
                if (direction == ConveyorBeltDirection.GO_WEST_TURN_SOUTH){
                    assertEquals(Heading.SOUTH, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_EAST_TURN_SOUTH) {
                    assertEquals(Heading.SOUTH, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_WEST_TURN_NORTH) {
                    assertEquals(Heading.NORTH, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_EAST_TURN_NORTH) {
                    assertEquals(Heading.NORTH, ((Player) hostPLayer).getHeading());
                }else if (direction == ConveyorBeltDirection.GO_SOUTH_TURN_EAST){
                    assertEquals(Heading.SOUTH, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_SOUTH_TURN_WEST) {
                    assertEquals(Heading.SOUTH, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_NORTH_TURN_EAST) {
                    assertEquals(Heading.NORTH, ((Player) hostPLayer).getHeading());
                } else if (direction == ConveyorBeltDirection.GO_NORTH_TURN_WEST) {
                    assertEquals(Heading.NORTH, ((Player) hostPLayer).getHeading());
                } else {
                    fail("Player heading not turned correctly on conveyor belt");
                }
                break;
            default:
                fail("Player heading not turned correctly on conveyor belt");
        }

    }

    @After
    public void cleanup() {
        if (game != null) {
            gameService.deleteGame(game);
        }
        if (host != null) {
            userService.removeUser(host);
        }
        if (guest != null) {
            userService.removeUser(guest);
        }
        game = null;
        host = null;
        guest = null;
    }


    @And("the player was heading {string}")
    public void thePlayerWasHeading(String arg0) {
        ((Player) hostPLayer).setHeading(Heading.valueOf(arg0.toUpperCase()));
        originaHeading = Heading.valueOf(arg0.toUpperCase());
    }

    @And("the new position was created through a conveyor belt move")
    public void theNewPositionWasCreatedThroughAConveyorBeltMove() {
        double step = newPosition.getStep();
        assertEquals(0.5, step % 1.0, 0.0001);

        List<Movement> allMovements = movementRepo.findAll();

        Movement creatingMovement = allMovements
                .stream()
                .filter(x -> x.getTo().getId().equals(newPosition.getId()) )
                .findFirst()
                .get();

        assertNull(creatingMovement.getCommand());

    }

}
