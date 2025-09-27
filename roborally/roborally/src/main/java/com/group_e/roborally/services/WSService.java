package com.group_e.roborally.services;

import com.group_e.roborally.dtos.GameEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service
public class WSService {

    private final SimpMessagingTemplate msg;

    public WSService(SimpMessagingTemplate template) {
        this.msg = template;
    }

    // ---- generic helpers ----
    public void gameEvent(String gameId, String type, Map<String, Object> payload) {
        // in service:
        msg.convertAndSend("/topic/game/" + gameId, new GameEvent(type, gameId, payload, Instant.now()));
    }
/*
    public void lobbyEvent(String type, Map<String, Object> payload) {
        var evt = Map.of(
                "type", type,
                "payload", payload,
                "ts", Instant.now().toString()
        );
        msg.convertAndSend("/topic/lobby", evt);
    }
*/
    // ---- convenience for your case ----
    public void gameStatusChanged(String gameId, String status) {
        gameEvent(gameId, "GAME_STATUS_CHANGED", Map.of("status", status));
    }

    // (Optional) keep old topic temporarily if your FE already subscribes to it
    public void sendGameStatus(String gameId, String status) {
        msg.convertAndSend("/topic/game-status/" + gameId, status); // legacy
        gameStatusChanged(gameId, status);                           // new envelope
    }
}
