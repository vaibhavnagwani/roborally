package com.group_e.roborally.services;

import com.group_e.roborally.dtos.*;
import com.group_e.roborally.dtos.websocket.GameEvent;
import com.group_e.roborally.dtos.websocket.GameListEvent;
import com.group_e.roborally.dtos.websocket.PlayerJoinedEvent;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.List;

@Service
public class WSService {
    private static final String TOPIC_GLOBAL_GAME = "/topic/games";
    private static final String TOPIC_GAME = "/topic/game/%s";

    private final SimpMessagingTemplate msg;

    public WSService(SimpMessagingTemplate template) {
        this.msg = template;
    }

    // ---- generic helpers ----
    private void publishGameEvent(UUID gameId, String type, Object payload) {
        GameEvent event = new GameEvent(type, gameId.toString(), payload, Instant.now());
        msg.convertAndSend(String.format(TOPIC_GAME, gameId), event);
    }

    // ---- Game events ----
    public void gameStatusChanged(UUID gameId, String status) {
        publishGameEvent(gameId, "GAME_STATUS_CHANGED", Map.of("status", status));
    }

    public void userJoinedLobby(UUID gameId, UUID userId, String username) {
        publishGameEvent(gameId, "USER_JOINED_LOBBY", Map.of(
                "userId", userId.toString(),
                "username", username));
    }

    public void roundPhaseChanged(UUID gameId, UUID roundId, String phase) {
        publishGameEvent(gameId, "ROUND_PHASE_CHANGED", Map.of(
                "roundId", roundId.toString(),
                "phase", phase));
    }

    public void energyCubeCollected(UUID gameId, UUID energyCubeId, UUID playerId) {
        publishGameEvent(gameId, "ENERGY_CUBE_COLLECTED", Map.of(
                "energyCubeId", energyCubeId.toString(),
                "playerId", playerId.toString()));
    }

    public void checkpointCollected(UUID gameId, UUID checkpointId, UUID playerId) {
        publishGameEvent(gameId, "CHECKPOINT_COLLECTED", Map.of(
                "checkpointId", checkpointId.toString(),
                "playerId", playerId.toString()));
    }

    public void winnerSelected(UUID gameId, String winners) {
        publishGameEvent(gameId, "WINNER_SELECTED", winners);
    }

    public void checkpointReached(UUID gameId, UUID playerId, String playerName, String playerColour,
                                  int checkpointNumber) {
        publishGameEvent(gameId, "CHECKPOINT_REACHED", Map.of(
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
                        "ownerName", ownerName),
                Instant.now());
        msg.convertAndSend(TOPIC_GLOBAL_GAME, event);
    }

    public void gameDeleted(UUID gameId) {
        GameListEvent event = new GameListEvent(
                "GAME_DELETED",
                gameId,
                Map.of("gameId", gameId.toString()),
                Instant.now());
        msg.convertAndSend(TOPIC_GLOBAL_GAME, event);
    }

    public void playerJoinedGame(UUID gameId, UUID userId, String username, String colour, int currentPlayerCount,
                                 int maxPlayers) {
        PlayerJoinedEvent event = new PlayerJoinedEvent(
                "PLAYER_JOINED",
                gameId,
                userId,
                username,
                colour,
                currentPlayerCount,
                maxPlayers,
                Instant.now());
        msg.convertAndSend(TOPIC_GLOBAL_GAME, event);
    }

    public void playerKickedFromLobby(UUID lobbyId, UUID playerId) {
        publishGameEvent(lobbyId, "PLAYER_KICKED_FROM_LOBBY", Map.of(
                "playerId", playerId.toString()));
    }


    public void playerFinishedProgramming(UUID gameId, UUID playerId, String userName) {
        publishGameEvent(gameId, "PLAYER_FINISHED_PROGRAMMING", Map.of(
                "playerId", playerId.toString(),
                "userName", userName));
    }

    public void sendInteractiveChoiceRequest(InteractiveChoiceRequest request) {
        publishGameEvent(
                request.getGameId(),
                "INTERACTIVE_CHOICE_REQUEST",
                Map.of(
                        "gameId", request.getGameId().toString(),
                        "playerId", request.getPlayerId().toString(),
                        "roundId", request.getRoundId().toString(),
                        "cardIndex", request.getCardIndex(),
                        "options", request.getOptions(),
                        "cardType", request.getCardType(),
                        "currentPlayerPositions", request.getCurrentPlayerPositions()
                )
        );
    }

    public void timerStarted(UUID gameId, UUID roundId, int seconds) {
        publishGameEvent(gameId, "PROGRAMMING_TIMER_STARTED", Map.of(
                "roundId", roundId.toString(),
                "seconds", String.valueOf(seconds)
        ));
    }

    public void programmingTimeExpired(UUID gameId, UUID roundId) {
        publishGameEvent(gameId, "PROGRAMMING_TIME_EXPIRED", Map.of(
                "roundId", roundId.toString()
        ));
    }

    public void programmingAutoCompleted(UUID gameId, UUID roundId, UUID playerId) {
        publishGameEvent(gameId, "PLAYER_AUTO_PROGRAMMED", Map.of(
                "roundId", roundId.toString(),
                "playerId", playerId.toString()
        ));
    }
}
