package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.CreateGameRequest;
import com.group_e.roborally.dtos.JoinGameRequest;
import com.group_e.roborally.dtos.StartGameRequest;
import com.group_e.roborally.model.Colour;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import com.group_e.roborally.services.WSService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("api/game")
public class GameController {

    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired private WSService wsService;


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
            Game game = gameService.startGame(request.getUserId(), request.getGameId());

            // push: IN_PROGRESS
            wsService.gameStatusChanged(
                    game.getId().toString(),
                    game.getStatus().name() // "IN_PROGRESS"
            );

            return game;

        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @PostMapping("/join")
    public ResponseEntity<String> joinGame(@RequestBody JoinGameRequest request) {
        var existentGame = gameService.getGameById(request.getGameId());
        var user = userService.getUserById(request.getUserId());

        try{
            gameService.joinGame(user, existentGame, request.getColour());
            return ResponseEntity.ok("Joined game successfully");
        }catch(Exception e){
            return ResponseEntity.badRequest().body("Failed to join" + e.getMessage());
        }

    }



    @GetMapping("/colours")
    public List<Colour> getAvailableColours(@RequestHeader UUID gameId) {
        var game = gameService.getGameById(gameId);
        return gameService.getAvailableColours(game);
    }


    @GetMapping("/getAllGames")
    public List<Game> getAllGames() {
        return gameService.getAllGames();
    }
}
