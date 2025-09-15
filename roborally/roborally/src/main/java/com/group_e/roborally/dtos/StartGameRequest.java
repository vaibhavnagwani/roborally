package com.group_e.roborally.dtos;


import java.util.UUID;

public class StartGameRequest {
    private UUID userId;
    private UUID gameId;

    // Getters and setters
    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public UUID getGameId() {
        return gameId;
    }

    public void setGameId(UUID gameId) {
        this.gameId = gameId;
    }
}