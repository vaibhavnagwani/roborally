package com.group_e.roborally.cucumber_steps.models;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.User;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import io.cucumber.spring.ScenarioScope;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.stereotype.Component;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;


@SpringBootTest
public class GameModelTest {

    @Autowired
    private UserService userService;

    private String nickName;
    private String gameName;
    private User user;
    private Game game;
    private Board board;
    private Player singlePlayer;

    @Given("a registered user with nickname {string} exists")
    public void aRegisteredUserWithNicknameExists(String arg0) {
        nickName = arg0;
        user = userService.createUser(nickName);
    }

    @When("I create a new game with the name {string}, with the dimensions {int} x {int}, and with {int} players")
    public void iCreateANewGameWithTheNameWithTheDimensionsXAndWithPlayersUsingTheGameService(String arg0, int arg1, int arg2, int arg3) {
        gameName = arg0;
        game = new Game(user, gameName, arg1, arg2, arg3);
    }

    @Then("I am the owner of the game")
    public void iAmTheOwnerOfTheGame() {
        assertEquals(user.getId(), game.getOwner().getId());
    }

    @And("I am the only player in the game")
    public void iAmTheOnlyPlayerInTheGame() {
        singlePlayer = game.getPlayers().stream().findFirst().get();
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
        assertEquals(board.getPlayerAssignedColours().size(), arg0);
    }

    @After
    public void cleanUp(){
        if (user != null) {
            userService.removeUser(user);
            user = null;
        }
    }

}


