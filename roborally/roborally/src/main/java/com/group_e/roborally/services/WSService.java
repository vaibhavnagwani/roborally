package com.group_e.roborally.services;

import com.group_e.roborally.dtos.CheckpointEvent;
import com.group_e.roborally.dtos.EnergyCubeEvent;
import com.group_e.roborally.dtos.GameEvent;
import com.group_e.roborally.dtos.RoundEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Service
public class WSService {

    private final SimpMessagingTemplate msg;

    public WSService(SimpMessagingTemplate template) {
        this.msg = template;
    }

    // ---- generic helpers ----
    public void gameEvent(String gameId, String type, Map<String, Object> payload) {
        msg.convertAndSend("/topic/game/" + gameId, new GameEvent(type, gameId, payload, Instant.now()));
    }


    // ---- convenience for your case ----
    public void gameStatusChanged(String gameId, String status) {
        gameEvent(gameId, "GAME_STATUS_CHANGED", Map.of("status", status));
    }

    // (Optional) keep old topic temporarily if your FE already subscribes to it
    public void sendGameStatus(String gameId, String status) {
        msg.convertAndSend("/topic/game-status/" + gameId, status); // legacy
        gameStatusChanged(gameId, status);                           // new envelope
    }

    public void roundPhaseChanged(UUID gameId, UUID roundId, String phase) {
        RoundEvent event = new RoundEvent(
                "ROUND_PHASE_CHANGED",
                gameId.toString(),
                roundId.toString(),
                phase,
                Instant.now()
        );

        msg.convertAndSend("/topic/"+gameId+"/round-phase/", event);
    }

    public void energyCubeCollected(UUID gameId, UUID energyCubeId, UUID playerId) {
        EnergyCubeEvent event = new EnergyCubeEvent(
                "ENERGY_CUBE_COLLECTED_EVENT",
                gameId.toString(),
                energyCubeId.toString(),
                playerId.toString()
        );
        msg.convertAndSend("/topic/"+gameId+"/energy-cube/", event);
    }

    public void checkpointCollected(UUID gameId, UUID checkpointId, UUID playerId) {
        CheckpointEvent event = new CheckpointEvent(
                "CHECKPOINT_COLLECTED_EVENT",
                gameId.toString(),
                checkpointId.toString(),
                playerId.toString()
        );
        msg.convertAndSend("/topic/"+gameId+"/checkpoint/", event);
    }

    public void winnerSelected(UUID gameId, UUID playerId) {
        GameEvent event = new GameEvent(
                "WINNER_SELECTED",
                gameId.toString(),
                playerId.toString(),
                Instant.now()
        );
        msg.convertAndSend("/topic/"+gameId+"/winner/", event);
    }
}
