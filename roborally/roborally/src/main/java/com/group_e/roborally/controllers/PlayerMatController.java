package com.group_e.roborally.controllers;


import com.group_e.roborally.dtos.RegisterCardsRequest;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.PlayerMat;
import com.group_e.roborally.services.GameService;
import com.group_e.roborally.services.PlayerMatService;
import com.group_e.roborally.services.PlayerService;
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
    private  PlayerService playerService;

    @Autowired
    private GameService gameService;

    @Autowired
    private RoundService roundService;

    @GetMapping("/random-cards")
    public ResponseEntity<ArrayList<Command>> getRandomCardsForAPlayer(@RequestParam UUID playerId,
                                                                       @RequestParam UUID gameId) {
        try {
            ArrayList<Command> cards = playerMatService.getRandomCardsForAPlayer(playerId, gameId);
            return ResponseEntity.ok(cards);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }



    @PostMapping("/{gameId}/players/{playerId}/register-cards")
    public ResponseEntity<String> registerCards(@PathVariable UUID gameId,
                                                @PathVariable UUID playerId,
                                                @RequestBody RegisterCardsRequest registerCardsRequest) {

        List<Command> selectedCards = registerCardsRequest.selectedCards();
        List<Command> discardedCards = registerCardsRequest.discardedCards();

        if (selectedCards == null || selectedCards.size() != 5) {
            return ResponseEntity.badRequest().body("Exactly 5 cards are required.");
        }
        if (discardedCards == null || discardedCards.size() > 4) {
            return ResponseEntity.badRequest().body("Up to 4 discarded cards are allowed.");
        }

        try {
            roundService.submitSelectedCards(gameId, playerId, selectedCards, discardedCards);
            return ResponseEntity.ok().build();

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

}
