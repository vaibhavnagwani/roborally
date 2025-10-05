package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import java.util.UUID;

public class ActivationPhaseTest {

    Game game;
    User user1, user2, user3;

    @Mock
    UserService userService;

    @InjectMocks
    GameService gameService;

    @Given("a game exists with {int} players")
    public void aGameExistsWithPlayers(int arg0) {
        user1 = userService.createUser("user1");

        user2 = userService.createUser("user2");
        user3 = userService.createUser("user3");

        game = gameService.createGame(user1.getId(), "Test Game", 5, 5, 4);
        game.setId(UUID.randomUUID());
        gameService.joinGame(user2, game, Colour.GREEN);
        gameService.joinGame(user3, game, Colour.BLUE);
    }

    @And("the game has started")
    public void theGameHasStarted() {
        game.setStatus(GameStatus.IN_PROGRESS);
        game.getBoard().setPhase(Phase.PROGRAMMING);
    }

    @And("the game has an active round")
    public void theGameHasAnActiveRound() {
    }

    @And("the round has finished a Programming round")
    public void theRoundHasFinishedAProgrammingRound() {
    }

    @And("the player has {int} programming cards from the Programming phase")
    public void thePlayerHasProgrammingCardsFromTheProgrammingPhase(int arg0) {
    }

    @When("the active round starts the Activation phase")
    public void theActiveRoundStartsTheActivationPhase() {
    }

    @Then("each of the programming cards for each of the players is activated")
    public void eachOfTheProgrammingCardsForEachOfThePlayersIsActivated() {
    }

    @And("each move is added to the round and the board")
    public void eachMoveIsAddedToTheRoundAndTheBoard() {
    }

    @And("the moves follow the rules of the game")
    public void theMovesFollowTheRulesOfTheGame() {
    }

    @And("all players have used their programming cards")
    public void allPlayersHaveUsedTheirProgrammingCards() {
    }
}
