package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.CreateGameRequest;
import com.group_e.roborally.dtos.StartGameRequest;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("api/game")
public class GameController {

    @Autowired
    private GameService gameService;


    @PostMapping
    public Game createGame(@RequestBody CreateGameRequest request) {
        return gameService.createGame(
                request.getUserId(),
                request.getName(),
                request.getWidth(),
                request.getHeight(),
                request.getNumberOfPlayers()
        );
    }

    @PostMapping("/start")
    public Game startGame(@RequestBody StartGameRequest request) {
        try {
            return gameService.startTheGame(request.getUserId(), request.getGameId());
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

}
