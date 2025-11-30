package com.group_e.roborally.services;

import com.group_e.roborally.dtos.websocket.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Service
public class WSService {
    private static final String TOPIC_GLOBAL_GAME = "/topic/games";
    private static final String TOPIC_GAME = "/topic/game/%s";

    private final SimpMessagingTemplate msg;

    public WSService(SimpMessagingTemplate template) {
        this.msg = template;
    }

    // ---- generic helpers ----
    public void gameEvent(UUID gameId, String type, Map<String, Object> payload) {
        msg.convertAndSend(TOPIC_GLOBAL_GAME + gameId.toString(),
        new GameEvent(type, gameId.toString(), payload, Instant.now()));
    }

    // ---- Game events ----
    public void gameStatusChanged(UUID gameId, String status) {
        gameEvent(gameId, "GAME_STATUS_CHANGED", Map.of("status", status));
    }

    public void userJoinedLobby(UUID gameId, UUID userId, String username) {
        GameEvent event = new GameEvent(
                "USER_JOINED_LOBBY",
                gameId.toString(),
                Map.of(
                        "userId", userId.toString(),
                        "username", username
                ),
                Instant.now()
        );
        msg.convertAndSend("/topic/"+gameId+"/lobby/", event);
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
        msg.convertAndSend("/topic/game/"+gameId, event);
    }

    public void winnerSelected(UUID gameId, String winners) {
        WinnerEvent event = new WinnerEvent(
                "WINNER_SELECTED",
                gameId.toString(),
                winners
        );
        msg.convertAndSend("/topic/game/"+gameId, event);
    }

    public void checkpointReached(UUID gameId, UUID playerId, String playerName, String playerColour, int checkpointNumber) {
        gameEvent(gameId, "CHECKPOINT_REACHED",
            Map.of(
                "playerId", playerId.toString(),
                "playerName", playerName,
                "playerColour", playerColour,
                "checkpointNumber", checkpointNumber));
        }

    // ---- Global game list events ----
    public void gameCreated(UUID gameId, String gameName, int maxPlayers, String ownerName) {
        GameListEvent event = new GameListEvent(
                "GAME_CREATED",
                gameId,
                Map.of(
                        "gameId", gameId.toString(),
                        "gameName", gameName,
                        "maxPlayers", maxPlayers,
                        "ownerName", ownerName
                ),
                Instant.now()
        );
        msg.convertAndSend("/topic/games", event);
    }

    public void gameDeleted(UUID gameId) {
        GameListEvent event = new GameListEvent(
                "GAME_DELETED",
                gameId,
                Map.of("gameId", gameId.toString()),
                Instant.now()
        );
        msg.convertAndSend("/topic/games", event);
    }

    public void playerJoinedGame(UUID gameId, UUID userId, String username, String colour, int currentPlayerCount, int maxPlayers) {
        PlayerJoinedEvent event = new PlayerJoinedEvent(
                "PLAYER_JOINED",
                gameId,
                userId,
                username,
                colour,
                currentPlayerCount,
                maxPlayers,
                Instant.now()
        );
        msg.convertAndSend("/topic/games", event);
    }

    public void playerKickedFromLobby(UUID lobbyId, UUID playerId) {
        GameEvent event = new GameEvent(
                "PLAYER_KICKED_FROM_LOBBY",
                lobbyId.toString(),
                Map.of(
                        "playerId", playerId.toString()
                ),
                Instant.now()
        );
        msg.convertAndSend("/topic/"+lobbyId+"/lobby/", event);
    }


    public void playerFinishedProgramming(UUID gameId, UUID playerId, String userName) {
        GameEvent event = new GameEvent(
                "PLAYER_FINISHED_PROGRAMMING",
                gameId.toString(),
                Map.of(
                        "playerId", playerId.toString(),
                        "userName", userName
                ),
                Instant.now()
        );
        msg.convertAndSend("/topic/" + gameId + "/programming/", event);
    }

}
