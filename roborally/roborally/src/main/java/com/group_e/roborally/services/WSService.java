package com.group_e.roborally.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service
public class WSService {

    private final SimpMessagingTemplate template;

    public WSService(SimpMessagingTemplate template) {
        this.template = template;
    }

    // ---- generic helpers ----
    public void gameEvent(String gameId, String type, Map<String, Object> payload) {
        var evt = Map.of(
                "type", type,
                "gameId", gameId,
                "payload", payload,
                "ts", Instant.now().toString()
        );
        template.convertAndSend("/topic/game/" + gameId, evt);
    }

    public void lobbyEvent(String type, Map<String, Object> payload) {
        var evt = Map.of(
                "type", type,
                "payload", payload,
                "ts", Instant.now().toString()
        );
        template.convertAndSend("/topic/lobby", evt);
    }

    // ---- convenience for your case ----
    public void gameStatusChanged(String gameId, String status) {
        gameEvent(gameId, "GAME_STATUS_CHANGED", Map.of("status", status));
    }

    // (Optional) keep old topic temporarily if your FE already subscribes to it
    public void sendGameStatus(String gameId, String status) {
        template.convertAndSend("/topic/game-status/" + gameId, status); // legacy
        gameStatusChanged(gameId, status);                           // new envelope
    }
}
