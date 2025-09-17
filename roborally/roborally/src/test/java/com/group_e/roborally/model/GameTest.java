package com.group_e.roborally.model;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;
import static org.assertj.core.api.AssertionsForClassTypes.assertThatThrownBy;

public class GameTest {

    User user;
    Game game;


    @BeforeEach
    public void setUp() throws DomainException {
        user = new User();
        game = new Game(user, "TestGame", 10, 10, 2);
    }

    @Test
    public void boardForGameCreated(){
        Assertions.assertNotNull(game.getBoard());
    }

    @Test
    public void correctGameOwner(){
        Assertions.assertEquals(user, game.getOwner());
    }

    @Test
    public void boardHasTheOwnerAsAPlayer(){
        var board = game.getBoard();
        boolean hasOwner = board.getAllPlayers().stream().anyMatch(p->p.getUser().equals(user));
        Assertions.assertTrue(hasOwner);
    }

    @Test
    void host_can_start_when_two_or_more_players() throws DomainException {
        var host = new User();
        host.setId(UUID.randomUUID());
        var game = new Game(host, "G1", 10, 10, 4); // constructor already creates owner-as-player

        // add a second player
        var p2User = new User();
        p2User.setId(UUID.randomUUID());
        var p2 = new Player(game.getBoard(), "p2", p2User);
        game.getBoard().addPlayer(p2, Colour.GREEN);

        var now = Instant.parse("2025-09-15T12:00:00Z");
        game.start(host, now);

        assertThat(game.getStatus()).isEqualTo(GameStatus.IN_PROGRESS);
        assertThat(game.getStartedAt()).isEqualTo(now);
        assertThat(game.getCurrentRoundNumber()).isEqualTo(1);

    }

    @Test
    void cannot_start_with_one_player_only() throws DomainException {
        var host = new User();
        host.setId(UUID.randomUUID());

        var game = new Game(host, "G1", 10, 10, 4); // only the host player exists

        assertThatThrownBy(() -> game.start(host, Instant.now())).isInstanceOf(DomainException.class)
                .hasMessageContaining("Not enough players");
    }

}
