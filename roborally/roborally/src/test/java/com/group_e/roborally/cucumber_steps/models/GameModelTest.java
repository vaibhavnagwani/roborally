package com.group_e.roborally.cucumber_steps.models;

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


@SpringBootTest
public class GameModelTest {

    @Autowired
    private UserService userService;

    private String nickName;
    private String gameName;
    private User user;
    private Game game;

    @Given("a registered user with nickname {string} exists")
    public void aRegisteredUserWithNicknameExists(String arg0) {
        nickName = arg0;
        user = userService.createUser(nickName);
    }

    @When("I create a new game with the name {string}, with the dimensions {int} x {int}, and with {int} players using the GameService")
    public void iCreateANewGameWithTheNameWithTheDimensionsXAndWithPlayersUsingTheGameService(String arg0, int arg1, int arg2, int arg3) {
        gameName = arg0;
        game = new Game(user, gameName, arg1, arg2, arg3);
//        gameService.createGame(user.getId(), gameName, arg1, arg2, arg3);
    }

    @Then("I am the owner of the game")
    public void iAmTheOwnerOfTheGame() {
        assertEquals(user.getId(), game.getOwner().getId());
    }

    @And("I am the only player in the game")
    public void iAmTheOnlyPlayerInTheGame() {
        Player singlePlayer = game.getPlayers().get(0);
        assertEquals(user.getId(), singlePlayer.getUser().getId());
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




    @After
    public void cleanUp(){
        if (user != null) {
            userService.removeUser(user);
            user = null;
        }
    }

}


