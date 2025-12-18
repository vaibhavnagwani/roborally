package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.dtos.InteractiveChoiceRequest;
import com.group_e.roborally.dtos.InteractiveChoiceResponse;
import com.group_e.roborally.model.*;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.PendingException;
import io.cucumber.java.en.And;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.junit.jupiter.api.Assertions;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;



import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/**
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 * @author Andrei Soldan, @s243873@dtu.dk
 */

@SpringBootTest
public class ActivationPhaseSteps {

    @Autowired
    private UserService userService;

    @Autowired
    private GameService gameService;

    @Autowired
    private PlayerMatService playerMatService;

    @Autowired
    private RoundService roundService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired
    private BoardElementService boardElementService;


    @Autowired
    private InteractiveChoiceService interactiveChoiceService;

    private Command capturedCommand;
    private Player testPlayer;
    private Player testPlayer2;
    private InteractiveChoiceRequest interactiveRequest;
    private Command receivedChoice;
    private Game game;
    private Round latestRound;
    private List<Player> players;
    private Board board;

    @Given("game exists with {int} players")
    public void a_game_exists_with_players(Integer numberOfPlayers) {
        User owner = userService.createUser("owner", "password", "owner");
        game = gameService.createGame(owner.getId(), "testGame", numberOfPlayers, BoardType.RISKY_CROSSING);
        board = game.getBoard();

        players = gameService.getAllPlayersInGame(game.getId());
        while (players.size() < numberOfPlayers) {
            User u = userService.createUser("user" + (players.size() + 1), "password", "user");
            gameService.joinGame(u, game, null);
            players = gameService.getAllPlayersInGame(game.getId());
        }

        Assertions.assertEquals(numberOfPlayers.intValue(), players.size());
    }

    @Given("game has started")
    public void the_game_has_started() {
        Game started = gameService.startGame(game.getOwner().getId(), game.getId());
        this.game = started;
        this.players = gameService.getAllPlayersInGame(game.getId());
        Assertions.assertEquals(GameStatus.IN_PROGRESS, started.getStatus());
    }

    @Given("game has an active round in the Programming phase")
    public void the_game_has_an_active_round_in_the_programming_phase() {
        List<Round> rounds = game.getRounds();
        Assertions.assertNotNull(rounds);
        Assertions.assertFalse(rounds.isEmpty());
        latestRound = rounds.getLast();
        latestRound.setActive(true);
        latestRound.setPhase(Phase.PROGRAMMING);
    }

    @Given("every player has {int} programming cards selected for the round")
    @Transactional
    public void each_player_has_programming_cards_selected_for_the_round(Integer cardCount) {

        List<Command> cards = Arrays.asList(Command.LEFT, Command.RIGHT, Command.LEFT, Command.LEFT, Command.U_TURN);

//        int y = 5;
//        int x = 5;

        for (Player p : players) {
              //we don't need to place players as they are being placed on gears in joinGame()
//            boardElementPositionService.setElementOnPosition(board, p, x, y,0 ,0);

            roundService.submitSelectedCards(game.getId(), p.getId(), cards, List.of());

            List<Command> selected = playerMatService.getSelectedCards(p.getId(), latestRound.getId());
            Assertions.assertEquals(cardCount.intValue(), selected.size());
//            y++;
//            x++;
        }
    }

    // look how the moves are executed. Activation Phase should start when the cards are submitted through the
    // roundService.submitSelectedCards(game.getId(), p.getId(), cards, List.of()); -- this at least does not break the db
    @When("activation phase is started for the active round")
//    @Transactional
    public void the_activation_phase_is_started_for_the_active_round() {
//        Round activeRound = roundService.getActiveRound(game.getId());
//        roundService.startActivationPhase(game.getId(), gameService.getAllPlayersInGame(game.getId()), activeRound);
//        game = gameService.getGameById(game.getId());
//        List<Round> rounds = game.getRounds();
//        Assertions.assertFalse(rounds == null || rounds.isEmpty());
//        latestRound = rounds.getLast();
    }

    @Then("round should contain {int} movements")
    public void the_round_should_contain_movements(Integer expectedCount) {
        List<Round> rounds = roundService.getGameRounds(game.getId());
        latestRound = rounds.getLast();
        List<Movement> movements = latestRound.getMovements();
        Assertions.assertNotNull(movements);
        Assertions.assertEquals(expectedCount.intValue(), movements.size());
    }

    @Then("each movement should have a non null from position and a non null to position")
    public void every_movement_should_have_non_null_from_and_to() {
        List<Movement> movements = latestRound.getMovements();
        Assertions.assertTrue(movements.stream().allMatch(m ->
                m.getFrom() != null && m.getFrom().getBoardElement() != null
                        && m.getTo() != null && m.getTo().getBoardElement() != null));
    }

    @Then("every player should have {int} BoardElementPosition entries for that round")
    public void each_player_should_have_board_element_positions_for_that_round(Integer expectedPerPlayer) {
        List<Movement> movements = latestRound.getMovements();

        for (Player p : players) {
            UUID playerId = p.getId();
            long countForPlayer = movements.stream()
                    .filter(m -> m.getFrom() != null && m.getFrom().getBoardElement() != null
                            && playerId.equals(m.getFrom().getBoardElement().getId()))
                    .count();

            // fallback: also count movements where 'to' references the player (defensive)
            countForPlayer += movements.stream()
                    .filter(m -> m.getTo() != null && m.getTo().getBoardElement() != null
                            && playerId.equals(m.getTo().getBoardElement().getId()))
                    .count();

            // each movement is counted twice (from and to) for the same move; divide by 2
            countForPlayer = Math.round(countForPlayer / 2.0);

            Assertions.assertEquals(expectedPerPlayer.intValue(), countForPlayer,
                    "Player " + playerId + " expected positions: " + expectedPerPlayer + " but got: " + countForPlayer);
        }
    }

    @Then("all players should have used their programming cards")
    public void all_players_should_have_used_their_programming_cards() {
        for (Player p : players) {
            List<Command> selected = playerMatService.getSelectedCards(p.getId(), latestRound.getId());
            Assertions.assertNotNull(selected);
        }
    }
    List<Command> anInteractivecard;
    List<Command> cards2;
    @When("a player has an INTERACTIVE card in their selected cards")
    @Transactional
    public void aPlayerHasAnINTERACTIVECardInTheirSelectedCards() {
        testPlayer = players.getFirst();
        testPlayer2 = players.get(1);
        // Set positions for both players before submitting cards
        boardElementPositionService.setElementOnPosition(board, testPlayer, 5, 5, 0, 0, null, null);
        boardElementPositionService.setElementOnPosition(board, testPlayer2, 6, 6, 0, 0, null, null);

        anInteractivecard = Arrays.asList(
                Command.INTERACTIVE, Command.FORWARD, Command.RIGHT, Command.LEFT, Command.U_TURN
        );

        cards2 = Arrays.asList(
                Command.FORWARD, Command.FORWARD, Command.RIGHT, Command.LEFT, Command.U_TURN
        );


    }


    @Then("an interactive choice is requested for the player and executed")
    public void anInteractiveChoiceIsRequestedForThePlayerAndExecuted() {

        ExecutorService executor = Executors.newSingleThreadExecutor();

        executor.submit(() -> {
            try {
                Thread.sleep(2000); // Give more time for activation to start

                InteractiveChoiceResponse response2 = new InteractiveChoiceResponse();
                response2.setPlayerId(testPlayer2.getId());
                response2.setRoundId(latestRound.getId());
                response2.setCardIndex(0);
                response2.setChosenCommand(Command.RIGHT);
                interactiveChoiceService.receivePlayerChoice(response2);

             //   receivedChoice = Command.RIGHT;
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });

        // Trigger activation - this blocks until response is received
        roundService.submitSelectedCards(game.getId(), testPlayer.getId(), cards2, List.of());
        roundService.submitSelectedCards(game.getId(), testPlayer2.getId(), anInteractivecard, List.of());

        executor.shutdown();
        Assertions.assertEquals(Command.RIGHT, interactiveChoiceService.getLastReturnedCommand());
    }





    private Player getPlayerOnGear(int x, int y) {
        Gear gear = (Gear) boardElementService.getElementOnPosition(board, x, y);
        return gear.getAssignedPlayer();
    }

    @Then("priority order should be determined from antenna for all players, for each register")
    public void priority_order_should_be_determined_from_antenna() {

        //hardcoded values needed to check if priority is being calculated correctly
        Player p1 = getPlayerOnGear(1, 4);
        Player p2 = getPlayerOnGear(0, 3);
        Player p3 = getPlayerOnGear(0, 6);
        Player p4 = getPlayerOnGear(1, 5);
        Player p5 = getPlayerOnGear(1, 1);
        Player p6 = getPlayerOnGear(1, 8);

        List<UUID> expected = List.of(p1.getId(), p2.getId(), p3.getId(), p4.getId(), p5.getId(), p6.getId());
        List<UUID> actual = roundService.computePriorityOrder(players, board);

        Assertions.assertEquals(expected, actual);
    }

    @After
    public void cleanup() {
        if (game != null) {
            gameService.deleteGame(game);
        }
        if (players != null) {
            for (Player p : players) {
                if (p.getUser() != null) {
                    userService.removeUser(p.getUser());
                }
            }
        }
        game = null;
        latestRound = null;
        players = null;
    }



}
