package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.GameStatus;

import java.util.UUID;

public class StartGameResponse {
    private UUID Id;
    private String name;
    private UUID ownerId;
    private GameStatus status;
    private GetGameBoard board;


    public UUID getId() {
        return Id;
    }

    public void setId(UUID id) {
        Id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public UUID getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(UUID ownerId) {
        this.ownerId = ownerId;
    }

    public GameStatus getStatus() {
        return status;
    }

    public void setStatus(GameStatus status) {
        this.status = status;
    }

    public GetGameBoard getBoard() {
        return board;
    }

    public void setBoard(GetGameBoard board) {
        this.board = board;
    }
}
