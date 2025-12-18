package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.model.Colour;
import com.group_e.roborally.model.User;

import java.util.Map;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class BoardPlayerRepresentationDto {
    User user;
    UUID playerId;

    public BoardPlayerRepresentationDto(User user, UUID playerId) {
        this.user = user;
        this.playerId = playerId;
    }

    public BoardPlayerRepresentationDto() {}

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public UUID getPlayerId() {
        return playerId;
    }

    public void setPlayerId(UUID playerId) {
        this.playerId = playerId;
    }
}
