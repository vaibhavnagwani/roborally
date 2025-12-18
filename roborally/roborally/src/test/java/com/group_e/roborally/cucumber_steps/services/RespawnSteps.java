package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementRepo;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.repositories.PlayerDeckRepo;
import com.group_e.roborally.repositories.SpaceRepo;
import com.group_e.roborally.services.*;
import io.cucumber.java.After;
import io.cucumber.java.en.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

/**
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */

public class RespawnSteps {

    @Autowired private UserService userService;
    @Autowired private GameService gameService;
    @Autowired private RoundService roundService;
    @Autowired private PlayerMatService playerMatService;
    @Autowired private PlayerService playerService;
    @Autowired private PlayerPositionService playerPositionService;
    @Autowired private BoardElementPositionService boardElementPositionService;
    @Autowired private PlayerDeckRepo playerDeckRepo;
    @Autowired private BoardElementRepo boardElementRepo;
    @Autowired private SpaceRepo spaceRepo;
    @Autowired private BoardRepo boardRepo;

    private Game game;
    private Round round;
    private Player activePlayer;
    User host;
    User guest;
    List<Command> cards;

    @Given("a game exists with {int} players, a reboot token, 2 gears and a pit")
    public void a_game_exists_with_players_and_board_elements(Integer numberOfPlayers) {
        host = userService.createUser("hostuser", "hashedPassword123", "Host");
        guest = userService.createUser("guestuser", "hashedPassword123", "Guest");

        Board board = new Board(5,5,"testboard");
        boardRepo.save(board);

        RebootToken reboot = new RebootToken();
        reboot.setBoard(board);
        boardElementRepo.save(reboot);
        boardElementPositionService.setElementOnPosition(board, reboot, 1, 2, 0, 0, Command.LEFT, null);
        spaceRepo.findByBoard_IdAndXAndY(board.getId(), 1, 2).ifPresent(space -> {
            space.setSpaceType(SpaceType.PRIMARY);
        });

        board.getElements().add(reboot);

        Gear gear1 = new Gear();
        gear1.setBoard(board);
        spaceRepo.findByBoard_IdAndXAndY(board.getId(), 1, 0)
                .ifPresent(space -> space.setSpaceType(SpaceType.SECONDARY));
        boardElementRepo.save(gear1);
        boardElementPositionService.setElementOnPosition(board, gear1, 1, 0, 0, 0, Command.LEFT, null);
        board.getElements().add(gear1);

        Gear gear2 = new Gear();
        gear2.setBoard(board);
        spaceRepo.findByBoard_IdAndXAndY(board.getId(), 3, 0)
                .ifPresent(space -> space.setSpaceType(SpaceType.SECONDARY));
        boardElementRepo.save(gear2);
        boardElementPositionService.setElementOnPosition(board, gear2, 3, 0, 0, 0, Command.LEFT, null);
        board.getElements().add(gear2);

        Pit pit = new Pit();
        pit.setBoard(board);
        boardElementRepo.save(pit);
        boardElementPositionService.setElementOnPosition(board, pit, 2, 1, 0, 0, Command.LEFT, null);
        board.getElements().add(pit);

        boardRepo.save(board);

        game = gameService.createGameWithCustomBoard(host.getId(), "Reboot Game", numberOfPlayers, board);
        gameService.joinGame(guest, game, null);
        game = gameService.startGame(host.getId(), game.getId());

        List<Player> players = gameService.getAllPlayersInGame(game.getId());
        activePlayer = players.getFirst();
    }


    @And("the game is started")
    public void the_game_is_started() {
        List<Round> rounds = game.getRounds();
        assertFalse(rounds.isEmpty());
        round = rounds.getLast();
        round.setActive(true);
        round.setPhase(Phase.PROGRAMMING);
    }

    @And("each player has {int} cards")
    public void eachPlayerHasCards(int cardCount) {
        //hardcoding the card sequence that leads to falling/rebooting in tests
        cards = List.of(
                Command.FAST_FORWARD,
                Command.FORWARD,
                Command.RIGHT,
                Command.FAST_FORWARD,
                Command.LEFT
        );
        playerMatService.setSelectedCards(activePlayer.getId(), round.getId(), cards);
    }

    @And("the game is in the Activation phase")
    public void the_game_is_in_the_activation_phase() {
        round.setPhase(Phase.ACTIVATION);
    }

    //primary/main board fall
    @And("the player falls off the main board")
    public void the_player_falls_off_the_main_board() {
        Board board = game.getBoard();
        Space edgeSpace = spaceRepo.findByBoard_IdAndXAndY(board.getId(), 4, 2)
                .orElseThrow(() -> new IllegalStateException("Edge space not found"));
        edgeSpace.setSpaceType(SpaceType.PRIMARY);
        List<BoardElementPosition> allPositions = boardElementPositionService.getAllPositions();
        System.out.println("=== All Positions in DB ===");
        for (BoardElementPosition pos : allPositions) {
            System.out.println(pos.getId() + " | " + pos.getBoardElement().getType() + " | "
                    + pos.getSpace().getX() + "," + pos.getSpace().getY());
        }

        BoardElementPosition playerPos = playerPositionService.addPlayerToPosition(activePlayer, edgeSpace, round.getRoundNumber(), 0, board);
        activePlayer.setHeading(Heading.EAST);
        playerService.savePlayer(activePlayer);
        boardElementPositionService.executeCardForAPlayerInRound(
                playerMatService.setSelectedCards(activePlayer.getId(), round.getId(), cards),
                round.getId(), 0, game, playerPos);
    }

    @Then("the player respawns at a reboot token")
    public void the_player_respawns_at_a_reboot_token() {
        Board board = game.getBoard();

        Space rebootSpace = spaceRepo.findByBoard_IdAndXAndY(board.getId(), 1, 2)
                .orElseThrow(() -> new IllegalStateException("Expected reboot token space not found"));

        boolean playerOnReboot = rebootSpace.getPositions().stream()
                .anyMatch(pos -> pos.getBoardElement() instanceof Player &&
                        ((Player) pos.getBoardElement()).getId().equals(activePlayer.getId()));

        assertTrue(playerOnReboot, "Player did not respawn on reboot token (1,2)");
    }

    //secondary board fall
    @And("the player falls off the secondary board")
    public void the_player_falls_off_the_secondary_board() {
        Board board = game.getBoard();
        Space secondaryEdge = spaceRepo.findByBoard_IdAndXAndY(board.getId(), 0, 0)
                .orElseThrow(() -> new IllegalStateException("Secondary edge space not found"));
        secondaryEdge.setSpaceType(SpaceType.SECONDARY);

        BoardElementPosition playerPos = playerPositionService.addPlayerToPosition(activePlayer, secondaryEdge, round.getRoundNumber(), 0, board);
        activePlayer.setHeading(Heading.WEST);
        playerService.savePlayer(activePlayer);
        boardElementPositionService.executeCardForAPlayerInRound(
                playerMatService.setSelectedCards(activePlayer.getId(), round.getId(), cards),
                round.getId(), 0, game, playerPos);
    }

    @Then("the player respawns at a gear position")
    public void the_player_respawns_at_a_gear_position() {
        Board board = game.getBoard();

        Space gearSpace = spaceRepo.findByBoard_IdAndXAndY(board.getId(), 1, 0)
                .orElseThrow(() -> new IllegalStateException("Gear space not found at (1,0)"));

        boolean playerOnGear = gearSpace.getPositions().stream()
                .anyMatch(pos -> pos.getBoardElement() instanceof Player &&
                        pos.getBoardElement().getId().equals(activePlayer.getId()));

        assertTrue(playerOnGear, "Player did not respawn on gear at (1,0)");
    }

    //pit fall
    @And("the player falls into a pit")
    public void the_player_falls_into_a_pit() {
        Board board = game.getBoard();
        Space currentSpace = spaceRepo.findByBoard_IdAndXAndY(board.getId(), 4, 1)
                .orElseThrow(() -> new IllegalStateException("Space not found"));
        currentSpace.setSpaceType(SpaceType.PRIMARY);
        BoardElementPosition playerPos = playerPositionService.addPlayerToPosition(activePlayer, currentSpace, round.getRoundNumber(), 0, board);
        activePlayer.setHeading(Heading.EAST);
        playerService.savePlayer(activePlayer);
        boardElementPositionService.executeCardForAPlayerInRound(
                playerMatService.setSelectedCards(activePlayer.getId(), round.getId(), cards),
                round.getId(), 0, game, playerPos);
    }

    @Then("the player respawns at a reboot token after pit fall")
    public void the_player_respawns_at_a_reboot_token_after_pit_fall() {
        Board board = game.getBoard();

        Space rebootSpace = spaceRepo.findByBoard_IdAndXAndY(board.getId(), 1, 2)
                .orElseThrow(() -> new IllegalStateException("Expected reboot token space not found"));

        boolean playerOnReboot = rebootSpace.getPositions().stream()
                .anyMatch(pos -> pos.getBoardElement() instanceof Player &&
                        pos.getBoardElement().getId().equals(activePlayer.getId()));

        assertTrue(playerOnReboot, "Player did not respawn on reboot token after pit fall (1,2)");
    }

    @And("all the remaining cards in the deck are discarded")
    public void all_the_remaining_cards_in_the_deck_are_discarded() {
        PlayerDeck deck = playerDeckRepo.findByPlayer_IdAndGame_Id(activePlayer.getId(), game.getId())
                .orElseThrow(() -> new RuntimeException("No deck found for player"));
        assertFalse(deck.getDiscardedCards().isEmpty(), "Discard pile should not be empty after reboot");
    }

    @After
    public void cleanup() {
        if (host != null) {
            userService.removeUser(host);
            host = null;
        }
        if (guest != null) {
            userService.removeUser(guest);
            guest = null;
        }
    }
}
