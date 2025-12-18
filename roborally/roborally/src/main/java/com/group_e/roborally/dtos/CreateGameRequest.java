package com.group_e.roborally.dtos;

import com.group_e.roborally.model.BoardType;

import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class CreateGameRequest {
    private UUID userId;
    private String name;
    private int numberOfPlayers;
    private BoardType boardType;

    // getters and setters
    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getNumberOfPlayers() {
        return numberOfPlayers;
    }

    public void setNumberOfPlayers(int numberOfPlayers) {
        this.numberOfPlayers = numberOfPlayers;
    }

    public BoardType getBoardType() {
        return boardType;
    }

    public void setBoardType(BoardType boardType) {
        this.boardType = boardType;
    }
}
