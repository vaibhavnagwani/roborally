package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.User;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.PlayerPositionService;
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
public class PlayerPositionServiceTest {

    @Autowired
    private PlayerPositionService playerPositionService;
    @Autowired
    private UserService userService;
    @Autowired
    private GameService gameService;

    private User user;
    private Game game;
    private Board board;
    private BoardElementPosition boardElementPosition;

    @Given("I registered as a user with nickname {string}")
    public void iRegisteredAsAUserWithNicknameExists(String arg0) {
        user = userService.createUser("andreiuser", "hashedPassword123", "Andrei");
    }

    @When("I create a new game with the name {string}, with the dimensions {int} x {int}, and with {int} players via the GameService")
    public void iCreateANewGameWithTheNameWithTheDimensionsXAndWithPlayersViaTheGameService(String arg0, int arg1, int arg2, int arg3) {
          game = gameService.createGame(user.getId(), arg0, arg1, arg2, arg3);
    }

    @And("the new game has a new Board with the name {string}")
    public void theNewGameHasANewBoardWithTheName(String arg0) {
        board = game.getBoard();
        assertEquals(board.getBoardName(), arg0);
    }

    @And("the Board has {int} columns appended to the original {int}")
    public void theBoardHasColumnsAppendedToTheOriginal(int additionalColumns, int originalColumns) {
        assertEquals(board.getWidth() - originalColumns, additionalColumns);
    }

    @Then("the player is placed on a an empty Space on the Board")
    public void thePlayerIsPlacedOnAnEmptySpaceOnTheBoard() {
        assertFalse(board.getPositions().isEmpty(), "Board should have player positions");

        boardElementPosition = board.getPositions().get(0);
        assertNotNull(boardElementPosition.getBoardElement(), "Player should be assigned");
        assertNotNull(boardElementPosition.getSpace(), "Space should be assigned");
    }

    @And("the player's position is in the extra columns")
    public void thePlayerSPositionIsInTheExtraColumns() {
        assertTrue(boardElementPosition.getSpace().getX() == board.getWidth() - 1 || boardElementPosition.getSpace().getX() == board.getWidth() - 2);
    }

    @After
    public void removeNewlyCreatedUser() {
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
