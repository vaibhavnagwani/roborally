package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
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

    User owner;
    User guest;
    Game game;
    Round round;
    Player ownerPlayer;


    // Store card lists for extended scenario
    private List<Command> ownerAvailableCards;
    private List<Command> ownerSelectedCards;

    List<Player> playersInGame;

    @Given("a game exists with {int} players")
    public void a_game_exists_with_players(int int1) {

        owner = userService.createUser("hostuser", "hashedPassword123", "Host");
        game = gameService.createGame(owner.getId(), "Funny Game", int1, BoardType.HIGH_OCTANE);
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
            var cardsForPlayer = playerMatService.getRandomCardsForAPlayer();
            assert (cardsForPlayer.size() == int1);
        }


    }


    @And("the player has {int} programming cards to choose from")
    public void thePlayerHasProgrammingCardsToChooseFrom(int arg0) {
        // Ensure playersInGame is initialized
        if (playersInGame == null) {
            playersInGame = gameService.getAllPlayersInGame(game.getId());
        }
        // Assuming the first player is the owner
        Player player = playersInGame.get(0); // Use get(0) instead of getFirst()
        ownerAvailableCards = playerMatService.getRandomCardsForAPlayer();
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
        playerMatService.setSelectedCards(player.getId(), round, ownerSelectedCards);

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



    @After
    public void cleanUp() {
        if (owner != null) {
            userService.removeUser(owner);
            owner = null;
        }

        if (guest != null) {
            userService.removeUser(guest);
            guest = null;
        }

        if (game != null) {
            gameService.deleteGame(game);
            game = null;
        }
    }


}



