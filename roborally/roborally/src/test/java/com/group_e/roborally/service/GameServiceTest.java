package com.group_e.roborally.service;

import com.group_e.roborally.model.DomainException;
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

import static com.group_e.roborally.model.Colour.*;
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
    void playerCannotJoinGameIfFull() throws DomainException {
        Player p1 = new Player(game.getBoard(), "P1", user);
        game.getBoard().addPlayer(p1, GREEN);
        assertFalse(gameService.playerCanJoinGame(game));
    }

    @Test
    void playerJoinsGameIfNotFull(){
        gameService.joinGame(user, game, GREEN);
        assertEquals(2, game.getNumberOfPlayers());
        assertEquals("GREEN", game.getBoard().getAllPlayers().get(1).getColour().toString());
    }

    @Test
    void playerJoiningThrowsErrorIfGameIsFull(){
        gameService.joinGame(user, game, BLUE);
        assertThrows(IllegalStateException.class, ()->gameService.joinGame(user, game, YELLOW));
    }


}
