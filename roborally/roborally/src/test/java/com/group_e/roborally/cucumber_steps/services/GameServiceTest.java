package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;


@SpringBootTest
public class GameServiceTest {

    @Autowired
    private UserService userService;
    @Autowired
    private GameService gameService;

    private String nickName;
    private String gameName;
    private User user;
    private Game game;
    private Board board;
    private Player singlePlayer;

    @Given("a registered user with nickname {string} exists")
    public void aRegisteredUserWithNicknameExists(String arg0) {
        nickName = arg0;
        user = userService.createUser("testuser", "hashedPassword123", nickName);
    }

    @When("I create a new game with the name {string}, with the dimensions {int} x {int}, and with {int} players")
    public void iCreateANewGameWithTheNameWithTheDimensionsXAndWithPlayersUsingTheGameService(String arg0, int arg1, int arg2, int arg3) {
        gameName = arg0;
        game = gameService.createGame(user.getId(), gameName, arg1, arg2, arg3);
        board = game.getBoard();
    }

    @Then("I am the owner of the game")
    public void iAmTheOwnerOfTheGame() {
        assertEquals(user.getId(), game.getOwner().getId());
    }

    @And("I am the only player in the game")
    public void iAmTheOnlyPlayerInTheGame() {
        var allPLayers = gameService.getAllPlayersInGame(game.getId());
        singlePlayer = allPLayers.stream().findFirst().get();
        assertEquals(user.getId(), singlePlayer.getUser().getId());
    }

    @And("I am assigned a colour from the colours on the Board")
    public void iAmAssignedAColourFromTheColoursOnTheBoard() {
        assertTrue(singlePlayer.getColour()!=null);
    }

    @And("the game has a new Board with the name {string}")
    public void theGameHasANewBoardWithTheName(String arg0) {
        assertEquals(game.getBoard().getBoardName(), arg0);
    }

    @And("the Board has at least one checkpoint on it")
    public void theBoardHasAtLeastOneCheckpointOnIt() {
        var boardElements = board.getElements();
        long checkpointCount = boardElements.stream()
                .filter(be -> be instanceof Checkpoint)
                .count();

        assertTrue(checkpointCount > 0, "Expected at least one checkpoint on the board");
    }

    @And("the board has {int} spaces")
    public void theBoardHasSpaces(int arg0) {
        assertEquals(game.getBoard().getSpaces().size(), arg0);
    }

    @And("the game has the status {string}")
    public void theGameHasTheStatus(String arg0) {
        assertEquals(game.getStatus().toString(), arg0);
    }


    @And("the board has {int} available colours")
    public void theBoardHasAvailableColours(int arg0) {
        board = game.getBoard();
        assertEquals(board.getColourSlots().size(), arg0);
    }

    @After
    public void cleanUp(){
        if (user != null) {
            userService.removeUser(user);
            user = null;
        }
        if(game != null) {
            gameService.deleteGame(game);
            game = null;
        }
    }


}


