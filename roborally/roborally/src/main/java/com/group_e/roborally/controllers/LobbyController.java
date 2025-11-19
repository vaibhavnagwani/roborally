package com.group_e.roborally.controllers;

import com.group_e.roborally.model.Lobby;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.repositories.LobbyRepo;
import com.group_e.roborally.services.LobbyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/lobby")
public class LobbyController {

    @Autowired
    private LobbyService lobbyService;


    @PostMapping("/{lobbyId}/kick/{playerId}")
    public ResponseEntity<String> kickPlayer(
            @PathVariable UUID lobbyId,
            @PathVariable UUID playerId
    ) {
        try {
            lobbyService.kickPlayerFromLobby(lobbyId, playerId);
            return ResponseEntity.ok("Player kicked successfully");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to kick player: " + e.getMessage());
        }
    }


}
