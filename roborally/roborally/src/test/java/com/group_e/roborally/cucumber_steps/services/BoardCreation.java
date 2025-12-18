package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.When;
import org.springframework.beans.factory.annotation.Autowired;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class BoardCreation {

    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;

    User host;
    User guest;
    Game game;
    Board board;

    @Given("there are two registered users who want to play a game")
    public void thereAreTwoRegisteredWhoWantToPlayAGame() {
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");
    }


    @When("the host choose the board type {string}")
    public void theHostChooseTheBoardType(String arg0) {
        game = gameService.createGame(host.getId(), "RandomGame", 2, BoardType.valueOf(arg0));

        // the guest should join as well with a random colour
        gameService.joinGame(guest, game, null);

        board = game.getBoard();
    }

    @And("the Board is of type {string}")
    public void theBoardIsOfType(String arg0) {
        assertEquals(board.getBoardType(), BoardType.valueOf(arg0));
    }

    @And("the Board has {int} {string} spaces")
    public void theBoardHasSpaces(int arg0, String arg1) {
        var boardSpaces = board.getSpaces().stream().filter(s -> s.getSpaceType() == SpaceType.valueOf(arg1)).toList();
        assertEquals(30, boardSpaces.size());
    }

    @And("the board has {int} spaces")
    public void theBoardHasSpaces(int arg0) {
        assertEquals(game.getBoard().getSpaces().size(), arg0);
    }

    @And("the board has as many occupied gears as there are players in the game")
    public void theBoardHasAsManyGearsAsThereArePlayersInTheGame() {
        int numberOfPLayers = game.getNumberOfPlayers();
        var gearsOnBoard = board.getElements().stream().filter(g -> g instanceof Gear && ((Gear) g).getAssignedPlayer()!=null).toList();

        assertEquals(numberOfPLayers, gearsOnBoard.size());
    }

    @And("the players are placed on the gears")
    public void thePlayersArePlacedOnTheGears() {
        var allGears = board.getElements().stream().filter(e -> e instanceof Gear && ((Gear) e).getAssignedPlayer() != null).toList();
        assertEquals(game.getNumberOfPlayers(), allGears.size());
    }

    @And("the board has a checkpoint on position {int} x {int}")
    public void theBoardHasACheckointOnPositionX(int arg0, int arg1) {
        var boardElementPositions = board.getPositions().stream().filter(p -> p.getSpace().getX() == arg0 && p.getSpace().getY() == arg1).toList().getFirst();

        assertNotNull(boardElementPositions.getBoardElement());
        assertEquals("checkpoint", boardElementPositions.getBoardElement().getType());

    }

    @And("the board has {int} walls")
    public void theBoardHasWalls(int arg0) {
        var walls = board.getElements().stream().filter(w -> w instanceof Wall).toList();

        assertEquals(arg0, walls.size());
    }

    @And("the board has {int} conveyor belts")
    public void theBoardHasConveyerBelts(int arg0) {

        var conveyor_belts = board.getElements().stream().filter(w -> w instanceof ConveyorBelt).toList();

        assertEquals(arg0, conveyor_belts.size());

    }


    @And("the board has a reboot token on position {int} x {int}")
    public void theBoardHasARebootTokenOnPositionX(int arg0, int arg1) {
        var boardElementPositions = board.getPositions().stream().filter(p -> p.getSpace().getX() == arg0 && p.getSpace().getY() == arg1).toList().getFirst();

        assertNotNull(boardElementPositions.getBoardElement());
        assertEquals("reboot_token", boardElementPositions.getBoardElement().getType());
    }

    @After
    public void cleanUp(){
        if (host != null) {
            userService.removeUser(host);
            host = null;
        }
        if (guest != null) {
            userService.removeUser(guest);
            guest = null;
        }
        if(game != null) {
            gameService.deleteGame(game);
            game = null;
        }
    }

    @And("the board has a priority antenna on position {int} x {int}")
    public void theBoardHasAPriorityAntennaOnPositionX(int arg0, int arg1) {
        var boardElementPositions = board.getPositions().stream().filter(p -> p.getSpace().getX() == arg0 && p.getSpace().getY() == arg1).toList().getFirst();

        assertNotNull(boardElementPositions.getBoardElement());
        assertEquals("priority_antenna", boardElementPositions.getBoardElement().getType());
    }

    @And("the board has {int} energy spaces")
    public void theBoardHasEnergySpaces(int arg0) {
        var energySpaces = board.getSpaces().stream().filter(s -> s.getSpaceType() == SpaceType.ENERGY).toList();
        assertEquals(arg0, energySpaces.size());
    }

    @And("there are {int} energy cubes on the board")
    public void thereAreEnergyCubesOnTheBoard(int arg0) {
        var energyCubes = board.getElements().stream().filter(e -> e instanceof  EnergyCube).toList();
        assertEquals(arg0, energyCubes.size());
    }
}
