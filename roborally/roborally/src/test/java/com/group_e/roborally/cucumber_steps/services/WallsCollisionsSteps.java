package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.PlayerRepo;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertTrue;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class WallsCollisionsSteps {
    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired private BoardElementService boardElementService;
    @Autowired private PlayerService playerService;
    @Autowired private PlayerMatService playerMatService;
    @Autowired private RoundService roundService;
    @Autowired private PlayerRepo playerRepo;

    User host;
    User guest;
    Game game;
    Board board;
    BoardElement mainPlayer;
    UUID playerId;
    Space wallSpace;
    Round latestRound;
    List<Player> allPlayers;


    @Given("a Random game is created with 2 players and the game is started")
    public void gameCreatedWithTwoPLayers(){
        host = userService.createUser("host", "host", "host");
        guest = userService.createUser("guest", "guest", "guest");

        game = gameService.createGame(host.getId(), "Random", 2, BoardType.RISKY_CROSSING);

        gameService.joinGame(guest, game, null);

        gameService.startGame(host.getId(), game.getId());

        allPlayers = gameService.getAllPlayersInGame(game.getId());

        board = game.getBoard();
        latestRound = roundService.getActiveRound(game.getId());
    }

    @And("a player is on a space that has a wall in {int} x {int}")
    public void aPlayerIsOnASpaceThatHasAWallInX(int arg0, int arg1) {
        mainPlayer = allPlayers.get(0);
        playerId = mainPlayer.getId();

        // setting 1, 2 because we know a wall is there
        // and we know the wall is on the north of that space
        boardElementPositionService.setElementOnPosition(board, mainPlayer, arg0,arg1, latestRound.getRoundNumber(), 0, Command.LEFT, null);
    }

    @When("the player tries to move through the wall")
    public void thePlayerTriesToMoveThroughTheWall() {
        playerService.setPlayerHeading(Heading.NORTH, playerId);

        List<Command> commands = Arrays.asList(Command.FORWARD, Command.FAST_FORWARD, Command.FF_FORWARD, Command.FAST_FORWARD, Command.FORWARD);

        for (Player player : allPlayers) {
            roundService.submitSelectedCards(game.getId(), player.getId(), commands, new ArrayList<>());
        }

    }

    @Then("the player remains on the same space in {int} x {int}")
    @Transactional
    public void thePlayerRemainsOnTheSameSpaceInX(int arg0, int arg1) {
        game = gameService.getGameById(game.getId());
        var allGamRounds = game.getRounds();
        var lastRound = allGamRounds.getLast();

        BoardElementPosition playerPosition = boardElementPositionService.getBoardElementPositionForASpecificRound(mainPlayer.getId(), latestRound.getId());
        assertTrue(playerPosition.getSpace().x == arg0 && playerPosition.getSpace().y == arg1);
    }


    @And("a player is on a space that is adjacent to a space with a wall in {int} x {int}")
    public void aPlayerIsOnASpaceThatIsAdjacentToASpaceWithAWallInX(int arg0, int arg1) {
        // we know this from the map
        mainPlayer = allPlayers.get(0);
        playerId = mainPlayer.getId();

        boardElementPositionService.setElementOnPosition(board, mainPlayer, arg0,arg1, 0, 0, null, null);
        playerService.setPlayerHeading(Heading.WEST, playerId);
    }

    @And("the wall is on the side of the adjacent space opposite to the player's direction")
    public void theWallIsOnTheSideOfTheAdjacentSpaceOppositeToThePlayerSDirection() {
        BoardElement wall = boardElementService.getElementOnPosition(board, 2,5);
        assert(wall instanceof Wall);
        Wall wallElement = (Wall) wall;
        assert(wallElement.getWallPosition() == WallPosition.EAST);
    }



    @When("the player tries to move into that space")
    public void thePlayerTriesToMoveIntoThatSpace() {
        List<Command> commands = Arrays.asList(Command.FORWARD, Command.FORWARD, Command.FORWARD, Command.FORWARD, Command.FORWARD);

        for (Player player : allPlayers) {
            roundService.submitSelectedCards(game.getId(), player.getId(), commands, new ArrayList<>());
        }
    }

    @After
    public void cleanUp(){
        if ( host != null) {
            userService.removeUser(host);
            host = null;
        }
        if ( guest != null) {
            userService.removeUser(guest);
            guest = null;
        }
        if (game != null) {
            try {
                // Refresh the game entity to get the latest version before deleting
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
    }



}
