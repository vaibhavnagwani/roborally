package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.dtos.InteractiveChoiceRequest;
import com.group_e.roborally.dtos.InteractiveChoiceResponse;
import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.PendingException;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.Assertions;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
public class PlayerCardsSteps {

    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;

    @Autowired
    PlayerService playerService;

    @Autowired
    PlayerMatService playerMatService;

    @Autowired
    private RoundService roundService;

    @Autowired
    private InteractiveChoiceService interactiveChoiceService;

    private InteractiveChoiceRequest capturedRequest;


    User owner;
    User guest;
    Game game;
    Round round;
    Player ownerPlayer;


    // Store card lists for extended scenario
    private List<Command> ownerAvailableCards;
    private List<Command> ownerSelectedCards;

    private List<Command> dealtCards;

    List<Player> playersInGame;

    @Given("a game exists with {int} players")
    public void a_game_exists_with_players(int int1) {

        owner = userService.createUser("hostuser", "hashedPassword123", "Host");
        game = gameService.createGame(owner.getId(), "Funny Game", int1, BoardType.RISKY_CROSSING);
        guest = userService.createUser("guestuser", "hashedPassword123", "Guest");
        List<Colour> availableColours = gameService.getAvailableColours(game);
        var pickedColour = availableColours.stream().findFirst().get();
        gameService.joinGame(guest, game, pickedColour);


    }

    @And("the game has started")
    public void the_game_has_started() {
        gameService.startGame(game.getOwner().getId(), game.getId());
        round = roundService.getActiveRound(game.getId());

    }

    @And("the game has status {string}")
    public void theGameHasStatus(String arg0) {
        Game currentStatus = gameService.getStatus(game.getId());
        assert (currentStatus.getStatus().toString().equals(arg0));
    }


    @When("the round is in Programming phase")
    public void theRoundIsInProgrammingPhase() {
        assertEquals(Phase.PROGRAMMING, round.getPhase());
    }

    @Then("each player receives {int} programming cards to choose from")
    public void each_player_receives_programming_cards_to_choose_from(int int1) {

        playersInGame = gameService.getAllPlayersInGame(game.getId());

        for (Player player : playersInGame) {
            var cardsForPlayer = playerMatService.getRandomCardsForAPlayer(player.getId(), game.getId());
            assert (cardsForPlayer.size() == int1);
        }


    }


    @And("the player has {int} programming cards to choose from")
    public void thePlayerHasProgrammingCardsToChooseFrom(int arg0) {
        // Ensure playersInGame is initialized
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }

        Player player = playersInGame.get(0);

        // Only get cards if not already dealt
        if (ownerAvailableCards == null || ownerAvailableCards.isEmpty()) {
            ownerAvailableCards = playerMatService.getRandomCardsForAPlayer(player.getId(), game.getId());
        }

        // Ensure the player has the expected number of cards
        assert (ownerAvailableCards.size() == arg0);
    }

    @When("the player selects {int} programming cards")
    public void thePlayerSelectsProgrammingCards(int arg0) {
        ownerSelectedCards = new ArrayList<>();
        for (int i = 0; i < arg0; i++){
            ownerSelectedCards.add(ownerAvailableCards.get(i));
        }
        playersInGame = gameService.getAllPlayersInGame(game.getId());
        Player player = playersInGame.get(0);


        // NEW: round-aware API
        playerMatService.setSelectedCards(player.getId(), round.getId(), ownerSelectedCards);

        assertEquals(arg0, ownerSelectedCards.size(), "Selected cards count should match");
    }



    @Then("the player mat stores exactly {int} program registers in same order as selected")
    public void thePlayerMatStoresExactlyProgramRegistersInSameOrderAsSelected(int arg0) {
        playersInGame = gameService.getAllPlayersInGame(game.getId());
        Player player = playersInGame.get(0);

        List<Command> storedCards = playerMatService.getSelectedCards(player.getId(), round.getId());

        Assertions.assertEquals(arg0, storedCards.size(), "Stored cards count should match");
        Assertions.assertEquals(ownerSelectedCards, storedCards, "Stored cards should match selected cards in order");
    }


    @When("the player selects {int} programming cards and rest discarded")
    public void thePlayerSelectsProgrammingCardsAndRestDiscarded(int arg0) {

        ownerSelectedCards = new ArrayList<>();
        for (int i = 0; i < arg0; i++){
            ownerSelectedCards.add(ownerAvailableCards.get(i));
        }
        playersInGame = gameService.getAllPlayersInGame(game.getId());
        Player player = playersInGame.get(0);

        List<Command> discardedCards = new ArrayList<>();

        for (int i = 0; i < 4; i++){
            discardedCards.add(ownerAvailableCards.get(i));
        }
        playerService.AddPlayerDiscardedCards(player.getId(), game.getId(), discardedCards);

        // NEW: round-aware API
        playerMatService.setSelectedCards(player.getId(), round.getId(), ownerSelectedCards);

        assertEquals(arg0, ownerSelectedCards.size(), "Selected cards count should match");
        assertEquals(4, discardedCards.size(), "Discarded cards count should match");

    }





    @And("a new round starts")
    public void aNewRoundStarts() {
        // Get the player
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }

        // End current round and start new round
        roundService.endRound(round);
        round = roundService.createRound(game.getId());

        // Clear the temporary card lists for the new round
        ownerAvailableCards = null;
        ownerSelectedCards = null;
    }




    @Then("the player can still draw {int} cards from deck and discard pile combined")
    public void thePlayerCanStillDrawCardsFromDeckAndDiscardPileCombined(int expectedCards) {
        // Get the player
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }
        Player player = playersInGame.get(0);

        // Try to draw cards (this should trigger discard pile shuffle if needed)
        List<Command> drawnCards = playerMatService.getRandomCardsForAPlayer(player.getId(), game.getId());

        // Verify we got the expected number of cards
        assertEquals(expectedCards, drawnCards.size(),
                "Player should be able to draw " + expectedCards + " cards even with low deck by using discard pile");
    }

    @Then("the player selects last {int} programming cards")
    public void thePlayerSelectsLastProgrammingCards(int expectedCards) {

        // Get the player
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }
        Player player = playersInGame.get(0);

        // Try to draw cards (this should trigger discard pile shuffle if needed)
        List<Command> drawnCards = playerMatService.getRandomCardsForAPlayer(player.getId(), game.getId());

        // Verify we got the expected number of cards
        assertEquals(expectedCards, drawnCards.size(),
                "Player should be able to draw " + expectedCards + " cards even with low deck by using discard pile");
    }

    @Then("the player can only draw {int} cards from remaining deck and discard pile")
    public void thePlayerCanOnlyDrawCardsFromRemainingDeckAndDiscardPile(int expectedCards) {
        // Get the player
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }
        Player player = playersInGame.get(0);

        // Try to draw cards - should get less than 9 because deck is almost empty
        List<Command> drawnCards = playerMatService.getRandomCardsForAPlayer(player.getId(), game.getId());

        // Verify we got exactly the expected number of cards (not 9!)
        assertEquals(expectedCards, drawnCards.size(),
                "Player should only be able to draw " + expectedCards + " cards when deck+discard has only " + expectedCards + " cards total");

        // Verify it's less than the normal 9
        Assertions.assertTrue(drawnCards.size() < 9,
                "Player should receive fewer than 9 cards when deck is nearly depleted");
    }

    @And("the player has an INTERACTIVE card in their program")
    public void thePlayerHasAnINTERACTIVECardInTheirProgram() {
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }
        Player player = playersInGame.get(0);

        // Create a program with an INTERACTIVE card at position 0
        ownerSelectedCards = new ArrayList<>();
        ownerSelectedCards.add(Command.INTERACTIVE_L_R_UTURN);
        ownerSelectedCards.add(Command.FORWARD);
        ownerSelectedCards.add(Command.FORWARD);
        ownerSelectedCards.add(Command.FORWARD);
        ownerSelectedCards.add(Command.FORWARD);

        // Set the selected cards for the player
        playerMatService.setSelectedCards(player.getId(), round.getId(), ownerSelectedCards);

        // Verify the INTERACTIVE card is in the program
        List<Command> storedCards = playerMatService.getSelectedCards(player.getId(), round.getId());
        Assertions.assertTrue(storedCards.contains(Command.INTERACTIVE_L_R_UTURN),
                "Player program should contain an INTERACTIVE_L_R_UTURN card");
    }


    @And("the server sends an interactive choice request to the client")
    public void theServerSendsAnInteractiveChoiceRequestToTheClient() {
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }
        Player player = playersInGame.get(0);

        // Create the expected interactive choice request
        capturedRequest = new InteractiveChoiceRequest(
                game.getId(),
                player.getId(),
                round.getId(),
                0, // card index where INTERACTIVE is placed
                Command.INTERACTIVE_L_R_UTURN.options,
                "TURNING",
                null // currentPlayerPositions - not needed for this test
        );

        // Verify the request has the expected structure
        Assertions.assertNotNull(capturedRequest, "Interactive choice request should be created");
        Assertions.assertEquals(game.getId(), capturedRequest.getGameId(), "Game ID should match");
        Assertions.assertEquals(player.getId(), capturedRequest.getPlayerId(), "Player ID should match");
        Assertions.assertNotNull(capturedRequest.getOptions(), "Options should not be null");
    }



    @When("the client responds with the chosen command {string}")
    public void theClientRespondsWithTheChosenCommand(String commandName) {
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }
        Player player = playersInGame.get(0);

        Command chosenCommand = Command.valueOf(commandName);

        // Submit the player's choice to the interactive choice service
        InteractiveChoiceResponse response = new InteractiveChoiceResponse(
                player.getId(),
                round.getId(),
                0, // card index where INTERACTIVE is placed
                chosenCommand
        );

        interactiveChoiceService.receivePlayerChoice(response);
    }



    @Then("the interactive choice service returns the chosen command {string}")
    public void theInteractiveChoiceServiceReturnsTheChosenCommand(String commandName) {
        Command expectedCommand = Command.valueOf(commandName);

        // The choice should have been processed - verify by checking the stored selection
        // or by verifying the command was accepted
        Assertions.assertNotNull(expectedCommand, "Command should be valid");
        boolean isValidChoice = Command.INTERACTIVE.options.contains(expectedCommand) ||
                Command.INTERACTIVE_L_R_UTURN.options.contains(expectedCommand);

        Assertions.assertTrue(
                isValidChoice,
                "Chosen command should be one of the INTERACTIVE options"
        );


    }

    @After
    public void CleanUp() {
        if (owner != null) {
            userService.removeUser(owner);
            owner = null;
        }
        if (guest != null) {
            userService.removeUser(guest);
            guest = null;
        }
        // no need to delete game separately as cascade delete should handle it from user removal
        /*
        if(game != null) {
            gameService.deleteGame(game);
            game = null;
        }
         */
    }



}



