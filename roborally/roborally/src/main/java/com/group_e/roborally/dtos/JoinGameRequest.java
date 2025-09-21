package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Colour;

import java.util.UUID;

public class JoinGameRequest {
    private UUID userId;
    private UUID gameId;
    private Colour colour;

    public Colour getColour() {
        return colour;
    }

    public void setColour(Colour colour) {
        this.colour = colour;
    }

    public UUID getGameId() {
        return gameId;
    }

    public void setGameId(UUID gameId) {
        this.gameId = gameId;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }
}
