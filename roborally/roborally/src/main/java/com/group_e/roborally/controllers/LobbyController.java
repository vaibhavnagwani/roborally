package com.group_e.roborally.controllers;

import com.group_e.roborally.model.Lobby;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.repositories.LobbyRepo;
import com.group_e.roborally.services.LobbyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/lobby")
public class LobbyController {

    @Autowired
    private LobbyService lobbyService;


    @PostMapping("/{lobbyId}/kick/{playerId}")
    public ResponseEntity<String> kickPlayer(
            @RequestHeader("lobbyId") UUID lobbyId,
            @RequestHeader("playerId") UUID playerId
    ) {
        try {
            lobbyService.kickPlayerFromLobby(lobbyId, playerId);
            return ResponseEntity.ok("Player kicked successfully");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to kick player: " + e.getMessage());
        }
    }


}
