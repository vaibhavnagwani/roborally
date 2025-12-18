package com.group_e.roborally.cucumber_steps.services;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
import com.group_e.roborally.model.*;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.RoundService;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
@SpringBootTest
public class RoundServiceSteps {

    @Autowired
    private UserService userService;
    @Autowired
    private GameService gameService;
    @Autowired
    private RoundService roundService;


    private Game game;
    private User host;
    private User guest;
    private Round latestGameRound;
    private UUID roundId;

    @Given("a game that has {int} players")
    public void aGameThatHas2Players(int numberOfPlayers) {
        host = userService.createUser("hostuser", "hashedPassword123", "Host");
        guest = userService.createUser("guestuser", "hashedPassword123", "Guest");
        game = gameService.createGame(host.getId(), "New Game", numberOfPlayers, BoardType.RISKY_CROSSING);

        gameService.joinGame(guest, game, null);

        game = gameService.startGame(host.getId(), game.getId());
        latestGameRound = game.getRounds().get(0);
        roundId = latestGameRound.getId();
    }

    @And("the game has been started")
    public void theGameHasBeenStarted() {
        assertSame(GameStatus.IN_PROGRESS, game.getStatus());
    }

    @And("the game has one active round")
    public void theGameHasOneActiveRound() {
        assertEquals(1, game.getRounds().size());
        assertTrue(latestGameRound.isActive());
    }

    @When("the round's Upgrade phase ends")
    public void theRoundSUpgradePhaseEnds() {
        roundService.setRoundPhase(game.getId(), latestGameRound.getId(), Phase.PROGRAMMING);
    }

    @Then("the round's Programming phase starts")
    public void theRoundSProgrammingPhaseStarts() {
        latestGameRound = roundService.getRoundById(roundId);
        assertEquals(Phase.PROGRAMMING, latestGameRound.getPhase());
    }

    @When("the round's Programming phase ends")
    public void theRoundSProgrammingPhaseEnds() {
        roundService.setRoundPhase(game.getId(), latestGameRound.getId(), Phase.ACTIVATION);
    }

    @And("the players each have {int} programming cards")
    public void thePlayersEachHaveProgrammingCards(int arg0) {
    }

    @When("I request round information for a round")
    public void iRequestRoundInformationForARound() {
    }

    @Then("the round's Activation phase starts")
    public void theRoundSActivationPhaseStarts() {
        latestGameRound = roundService.getRoundById(roundId);
        assertEquals(Phase.ACTIVATION, latestGameRound.getPhase());
    }


    @Then("I should see the information")
    public void iShouldSeeTheInformation() {
        Round fetchedRound = roundService.getRoundById(roundId);
        assertNotNull(fetchedRound);
        assertEquals(roundId, fetchedRound.getId());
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
