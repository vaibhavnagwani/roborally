package com.group_e.roborally.model;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

public class GameTest {

    User user;
    Game game;


    @BeforeEach
    public void setUp() {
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
        boolean hasOwner = board.getPlayers().stream().anyMatch(p->p.getUser().equals(user));
        Assertions.assertTrue(hasOwner);
    }

}
