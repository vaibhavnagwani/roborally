package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.CreateGameRequest;
import com.group_e.roborally.dtos.JoinGameRequest;
import com.group_e.roborally.dtos.StartGameRequest;
import com.group_e.roborally.dtos.mappers.GameMapper;
import com.group_e.roborally.dtos.responses.CreateGameResponse;
import com.group_e.roborally.dtos.responses.StartGameResponse;
import com.group_e.roborally.model.BoardType;
import com.group_e.roborally.model.Colour;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.UserService;
import com.group_e.roborally.services.WSService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */
@RestController
@RequestMapping("api/game")
public class GameController {

    @Autowired
    private GameService gameService;
    @Autowired
    private UserService userService;
    @Autowired
    private WSService wsService;


    @PostMapping
    public ResponseEntity<CreateGameResponse> createGame(@RequestBody CreateGameRequest request) {

        try {
            Game game =  gameService.createGame(
                    request.getUserId(),
                    request.getName(),
                    request.getNumberOfPlayers(),
                    request.getBoardType()
            );
            CreateGameResponse dto = GameMapper.INSTANCE.toResponse(game);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            throw new RuntimeException("Failed to create game", e);
        }

    }

    @PostMapping("/start")
    public ResponseEntity<?> startGame(@RequestBody StartGameRequest request) {
        try {
            Game game = gameService.startGame(request.getUserId(), request.getGameId());
            StartGameResponse dto = GameMapper.INSTANCE.toGameStartedResponse(game);
            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Internal server error"));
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
            return ResponseEntity.badRequest().body("Failed to join: " + e.getMessage());
        }

    }



    @GetMapping("/colours")
    public ResponseEntity<List<Colour>> getAvailableColours(@RequestHeader UUID gameId) {
        try {
            var game = gameService.getGameById(gameId);
            return ResponseEntity.ok(gameService.getAvailableColours(game));
        }
        catch (Exception e) {
            throw new RuntimeException("Game not found with ID: " + gameId);
        }
    }


    @GetMapping("/getAllGames")
    public ResponseEntity<List<CreateGameResponse>>getAllGames() {
        try {
            List<CreateGameResponse> list = new ArrayList<>();
            var allGames = gameService.getAllGames();

            if(allGames.isEmpty()){
                return ResponseEntity.ok(list);
            }

            for(Game game : allGames){
                try{
                    CreateGameResponse dto = GameMapper.INSTANCE.toResponse(game);
                    list.add(dto);
                }
                catch(Exception e){
                    e.printStackTrace();
                    return ResponseEntity.badRequest().body(list);
                }
            }

          return ResponseEntity.ok(list);
        } catch (Exception e) {
            throw new RuntimeException("No games found");
        }
    }


    @PostMapping("/{gameId}/end/{userId}")
    public ResponseEntity<String> endGame(@PathVariable UUID gameId, @PathVariable UUID userId) {
        try {
            Game game = gameService.endGame(gameId, userId);
            if (game != null) {
                return ResponseEntity.ok("Game ended successfully");
            }
            return ResponseEntity.badRequest().body("Game not found");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to end game: " + e.getMessage());
        }
    }

}
