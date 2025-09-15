package com.group_e.roborally.service;

import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.User;
import com.group_e.roborally.services.GameService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
public class GameServiceTest {
    @InjectMocks
    private GameService gameService;
    private User user;
    private Game game;

    @BeforeEach
    void initializeTests(){
        User owner = new User();
        user = new User();
        user.setId(UUID.randomUUID());
        game = new Game(owner, "TestGame", 10, 10, 2);
        game.setId(UUID.randomUUID());
    }

    @Test
    void playerCanJoinGameIfNotFull(){
        assertTrue(gameService.playerCanJoinGame(game));
    }

    @Test
    void playerCannotJoinGameIfFull(){
        Player p1 = new Player(game.getBoard(), "Blue", "P1", user);
        game.getBoard().addPlayer(p1);
        assertFalse(gameService.playerCanJoinGame(game));
    }

    @Test
    void playerJoinsGameIfNotFull(){
        Player p1 = new Player(game.getBoard(), "Blue", "P1", user);
        gameService.joinGame(user, game, "Green");
        assertEquals(2, game.getNumberOfPlayers());
        assertEquals("Green", game.getBoard().getAllPlayers().get(1).getColor());
    }

    @Test
    void playerJoiningThrowsErrorIfGameIsFull(){
        gameService.joinGame(user, game, "Blue");
        assertThrows(IllegalStateException.class, ()->gameService.joinGame(user, game, "Yellow"));
    }


}
