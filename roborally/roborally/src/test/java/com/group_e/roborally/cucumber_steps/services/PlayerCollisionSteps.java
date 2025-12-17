package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class PlayerCollisionSteps {

    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired
    private RoundService roundService;
    @Autowired
    private PlayerService playerService;


    User host;
    User guest;
    Game game;
    Board board;
    BoardElement hostPLayer;
    BoardElement guestPLayer;
    UUID roundId;

    @Given("there are two players in a game and the game is started")
    public void thereAreTwoPlayersInAGame() {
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

    @And("the host's player is at position \\({int}, {int})")
    public void theHostSPlayerIsAtPosition(int arg0, int arg1) {
        var hostPosition = boardElementPositionService.setElementOnPosition(board, hostPLayer, arg0, arg1, 1, 0, Command.LEFT, null);
    }

    @And("the guest's player is at position \\({int}, {int})")
    public void theGuestSPlayerIsAtPosition(int arg0, int arg1) {

        var guestPosition = boardElementPositionService.setElementOnPosition(board, guestPLayer, arg0, arg1, 1, 0, Command.LEFT, null);

    }

    @When("the host's player moves {string} once")
    public void theHostSPlayerMoves(String arg0) {
        Heading hostHeading = Heading.valueOf(arg0);
        ((Player) hostPLayer).setHeading(hostHeading);
        playerService.setPlayerHeading(hostHeading, hostPLayer.getId());

        List<Command> hostCommands = List.of(Command.FORWARD);// this is needed for the rotating conv belts

        List<Command> guestCommands = List.of(Command.LEFT);// this is needed for the rotating conv belts

        roundService.submitSelectedCards(game.getId(), hostPLayer.getId(), hostCommands, List.of());
        roundService.submitSelectedCards(game.getId(), guestPLayer.getId(), guestCommands, List.of());
    }

    @When("the host's player moves {string} twice")
    public void theHostSPlayerMovesTwice(String arg0) {
        Heading hostHeading = Heading.valueOf(arg0);
        ((Player) hostPLayer).setHeading(hostHeading);
        playerService.setPlayerHeading(hostHeading, hostPLayer.getId());

        List<Command> hostCommands = List.of(Command.FAST_FORWARD);// this is needed for the rotating conv belts

        List<Command> guestCommands = List.of(Command.LEFT);// this is needed for the rotating conv belts

        roundService.submitSelectedCards(game.getId(), hostPLayer.getId(), hostCommands, List.of());
        roundService.submitSelectedCards(game.getId(), guestPLayer.getId(), guestCommands, List.of());
    }

    @When("the host's player moves {string} three times")
    public void theHostSPlayerMovesThreeTimes(String arg0) {
        Heading hostHeading = Heading.valueOf(arg0);
        ((Player) hostPLayer).setHeading(hostHeading);
        playerService.setPlayerHeading(hostHeading, hostPLayer.getId());

        List<Command> hostCommands = List.of(Command.FF_FORWARD);// this is needed for the rotating conv belts

        List<Command> guestCommands = List.of(Command.LEFT);// this is needed for the rotating conv belts

        roundService.submitSelectedCards(game.getId(), hostPLayer.getId(), hostCommands, List.of());
        roundService.submitSelectedCards(game.getId(), guestPLayer.getId(), guestCommands, List.of());
    }

    @Then("the host's player should be at position \\({int}, {int})")
    public void theHostSPlayerShouldBeAtPosition(int arg0, int arg1) {
        var latestHostPosition = boardElementPositionService.getBoardElementPositionForASpecificRound(hostPLayer.getId(), roundId);
        assertTrue(latestHostPosition.getSpace().x == arg0 && latestHostPosition.getSpace().y == arg1);
    }

    @And("the guest's player should be at position \\({int}, {int})")
    public void theGuestSPlayerShouldBeAtPosition(int arg0, int arg1) {
        var latestGuestPosition = boardElementPositionService.getBoardElementPositionForASpecificRound(guestPLayer.getId(), roundId);
        assertTrue(latestGuestPosition.getSpace().x == arg0 && latestGuestPosition.getSpace().y == arg1);

    }

    @When("the host player moves {string} once, the guest player moves {string} twice")
    public void theHostPlayerMovesOnceTheGuestPlayerMovesTwice(String hostHeadingStr, String guestHeadingStr) {
        Heading hostHeading = Heading.valueOf(hostHeadingStr);
        Heading guestHeading = Heading.valueOf(guestHeadingStr);

        ((Player) hostPLayer).setHeading(hostHeading);
        playerService.setPlayerHeading(hostHeading, hostPLayer.getId());

        ((Player) guestPLayer).setHeading(guestHeading);
        playerService.setPlayerHeading(guestHeading, guestPLayer.getId());


        List<Command> hostCommands = List.of(Command.FORWARD);// this is needed for the rotating conv belts

        List<Command> guestCommands = List.of(Command.FAST_FORWARD);// this is needed for the rotating conv belts

        roundService.submitSelectedCards(game.getId(), hostPLayer.getId(), hostCommands, List.of());
        roundService.submitSelectedCards(game.getId(), guestPLayer.getId(), guestCommands, List.of());
    }

    @After
    public void cleanup() {
        if (game != null) {
            gameService.deleteGame(game);
        }
        if(host != null){
            userService.removeUser(host);
        }
        if(guest != null){
            userService.removeUser(guest);
        }
        host = null;
        guest = null;
        game = null;
    }

    @When("the host player moves {string} once, the guest player moves {string} twice, the host player moves three times, the guest player moves once,the host player moves once, the guest player moves twice,the host player moves three times, the guest player moves three times, the host player moves twice, the guest player moves twice,")
    public void theHostPlayerMovesOnceTheGuestPlayerMovesTwiceTheHostPlayerMovesThreeTimesTheGuestPlayerMovesOnceTheHostPlayerMovesOnceTheGuestPlayerMovesTwiceTheHostPlayerMovesThreeTimesTheGuestPlayerMovesThreeTimesTheHostPlayerMovesTwiceTheGuestPlayerMovesTwice(String arg0, String arg1) {

        Heading hostHeading = Heading.valueOf(arg0);
        Heading guestHeading = Heading.valueOf(arg1);

        ((Player) hostPLayer).setHeading(hostHeading);
        playerService.setPlayerHeading(hostHeading, hostPLayer.getId());

        ((Player) guestPLayer).setHeading(guestHeading);
        playerService.setPlayerHeading(guestHeading, guestPLayer.getId());

        List<Command> hostCommands = List.of(Command.FORWARD, Command.FF_FORWARD, Command.FORWARD, Command.FF_FORWARD, Command.FAST_FORWARD);// this is needed for the rotating conv belts

        List<Command> guestCommands = List.of(Command.FAST_FORWARD, Command.FORWARD, Command.FAST_FORWARD, Command.FF_FORWARD, Command.FAST_FORWARD);// this is needed for the rotating conv belts

//        List<Command> hostCommands = List.of(Command.FORWARD, Command.FF_FORWARD);// this is needed for the rotating conv belts
//
//        List<Command> guestCommands = List.of(Command.FAST_FORWARD, Command.FORWARD);// this is needed for the rotating conv belts


        roundService.submitSelectedCards(game.getId(), hostPLayer.getId(), hostCommands, List.of());
        roundService.submitSelectedCards(game.getId(), guestPLayer.getId(), guestCommands, List.of());}
}
