package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.RoundRepo;
import com.group_e.roborally.services.*;
import com.group_e.roborally.repositories.*;
import io.cucumber.java.en.*;
import org.junit.jupiter.api.Assertions;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.stereotype.Component;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import static org.mockito.Mockito.verify;
import static org.mockito.ArgumentMatchers.eq;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;

@SpringBootTest
public class ProgrammingTimerSteps {

    @Autowired private UserService userService;
    @Autowired private GameService gameService;
    @Autowired private RoundService roundService;
    @Autowired private PlayerMatService playerMatService;
    @Autowired private PlayerDeckRepo playerDeckRepo;
    @Autowired private PlayerRepo playerRepo;
    @Autowired private GameRepo gameRepo;

    @Autowired private RoundRepo roundRepo;

    @MockitoBean
    private WSService wsService;

    private Game game;
    private Round round;
    private List<Player> players;
    private Round latestRound;

    private final AtomicBoolean timerEventFired = new AtomicBoolean(false);

    @Given("a fresh game with {int} players")
    public void a_fresh_game_with_players(Integer numberOfPlayers) {
        User owner = userService.createUser("timerOwner", "password", "timerOwner");
        game = gameService.createGame(owner.getId(), "timerGame", numberOfPlayers, BoardType.RISKY_CROSSING);

        players = gameService.getAllPlayersInGame(game.getId());
        while (players.size() < numberOfPlayers) {
            User u = userService.createUser("timerUser" + (players.size() + 1), "password", "t");
            gameService.joinGame(u, game, null);
            players = gameService.getAllPlayersInGame(game.getId());
        }

        Assertions.assertEquals(numberOfPlayers.intValue(), players.size());
    }

    @Given("the fresh game has been started")
    public void fresh_game_started() {
        game = gameService.startGame(game.getOwner().getId(), game.getId());
        players = gameService.getAllPlayersInGame(game.getId());
        Assertions.assertEquals(GameStatus.IN_PROGRESS, game.getStatus());
    }

    @Given("the current round is set to Programming phase")
    public void current_round_is_programming_phase() {
        latestRound = game.getRounds().getLast();
        latestRound.setActive(true);
        latestRound.setPhase(Phase.PROGRAMMING);
    }

    @When("{int} players submit their programming cards")
    public void players_submit_cards(int count) {
        List<Command> cards = List.of(Command.FORWARD, Command.RIGHT, Command.LEFT, Command.U_TURN, Command.FORWARD);

        for (int i = 0; i < count; i++) {
            Player p = players.get(i);
            roundService.submitSelectedCards(game.getId(), p.getId(), cards, List.of());
        }
    }

    @Then("the programming timer should have started for the round")
    public void timer_should_have_started() {
        Round updated = roundService.getRoundById(latestRound.getId());

        Assertions.assertTrue(updated.isTimerStarted(), "Timer should be started");
    }

    @Then("the round should have a programming end time set")
    public void end_time_set() {
        Round updated = roundService.getRoundById(latestRound.getId());

        Assertions.assertNotNull(updated.getProgrammingEndTime(), "End time must be set");
        Assertions.assertTrue(updated.getProgrammingEndTime().isAfter(Instant.now()));
    }

    @When("the programming timer expires")
    public void timer_expires() {
        Player remaining = players.get(2);

        // Ensure remaining player has a REAL deck row for (player, game) with enough cards
        PlayerDeck deck = playerDeckRepo.findByPlayer_IdAndGame_Id(remaining.getId(), game.getId())
                .orElseGet(() -> {
                    PlayerDeck d = new PlayerDeck();
                    d.setPlayer(playerRepo.getReferenceById(remaining.getId()));
                    d.setGame(gameRepo.getReferenceById(game.getId()));
                    d.setCards(new ArrayList<>());
                    d.setDiscardedCards(new ArrayList<>());
                    return playerDeckRepo.save(d);
                });

        // Put enough cards into the deck so getRandomCardsForAPlayer can draw up to 9
        deck.setCards(new ArrayList<>(List.of(
                Command.FORWARD, Command.RIGHT, Command.LEFT, Command.U_TURN, Command.MOVE_BACKWARD,
                Command.FORWARD, Command.RIGHT, Command.LEFT, Command.U_TURN, Command.MOVE_BACKWARD,
                Command.FORWARD, Command.RIGHT
        )));
        deck.setDiscardedCards(new ArrayList<>());
        playerDeckRepo.save(deck);

        // Force timer expiration by modifying DB value
        latestRound.setProgrammingEndTime(Instant.now().minusSeconds(1));
        latestRound.setTimerStarted(true);
        roundRepo.save(latestRound);

        roundService.forceProgrammingEnd(latestRound.getId());
    }

    @Then("the remaining player should have auto-filled registers")
    public void remaining_player_auto_filled() {
        Player remaining = players.get(2);

        List<Command> selected =
                playerMatService.getSelectedCards(remaining.getId(), latestRound.getId());

        Assertions.assertEquals(5, selected.size(), "Auto-filled should contain 5 commands");
    }

    @Then("the activation phase should have started")
    public void activation_started() {
        Round updated = roundService.getRoundById(latestRound.getId());
        Assertions.assertEquals(Phase.ACTIVATION, updated.getPhase());
    }

    @Then("a PROGRAMMING_TIMER_STARTED websocket event should be published")
    public void websocket_event() {
        verify(wsService).timerStarted(eq(game.getId()), eq(latestRound.getId()), eq(30));
    }
}
