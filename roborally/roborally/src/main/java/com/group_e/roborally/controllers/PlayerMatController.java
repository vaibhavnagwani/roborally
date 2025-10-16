package com.group_e.roborally.controllers;


import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.PlayerMat;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.PlayerMatService;
import com.group_e.roborally.services.RoundService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/playermat")
public class PlayerMatController {


    @Autowired
    private PlayerMatService playerMatService;
    @Autowired
    private RoundService roundService;

    @Autowired
    private GameService gameService;

    /*
    @GetMapping("/games/{gameId}/players/{playerId}")
    public ResponseEntity<PlayerMatDto> getActivePlayerMat(@PathVariable UUID gameId,
                                                           @PathVariable UUID playerId) {
        try {
            Round active = roundService.getActiveRound(gameId);
            PlayerMat mat = playerMatService.ensureMatForRound(playerId, active);
            return ResponseEntity.ok(PlayerMatDto.from(mat));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build(); // no active round
        }
    }
*/

    @GetMapping("/random-cards")
    public ResponseEntity<ArrayList<Command>> getRandomCardsForAPlayer() {
        try {
            ArrayList<Command> cards = playerMatService.getRandomCardsForAPlayer();
            return ResponseEntity.ok(cards);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }



    @PostMapping("/{gameId}/players/{playerId}/register-cards")
    public ResponseEntity<String> registerCards(@PathVariable UUID gameId,
                                              @PathVariable UUID playerId,
                                              @RequestBody List<Command> selectedCards) {
        if (selectedCards == null || selectedCards.size() != 5) {
            return ResponseEntity.badRequest().body("Exactly 5 cards are required.");
        }

        try {
            gameService.submitSelectedCards(gameId, playerId, selectedCards);
            return ResponseEntity.ok().build();

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

}
