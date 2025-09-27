package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.GameStatus;
import com.group_e.roborally.model.PlayerColourMapping;
import com.group_e.roborally.model.User;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class CreateGameResponse {
    private UUID Id;
    private String name;
    private User owner;
    private int numberOfPlayers;
    private GameStatus status;
    private List<PlayerColourMapping> colourSlots = new ArrayList<>();

//    public CreateGameResponse(Game game) {
//        this.Id = game.getId();
//    }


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

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public int getNumberOfPlayers() {
        return numberOfPlayers;
    }

    public void setNumberOfPlayers(int numberOfPlayers) {
        this.numberOfPlayers = numberOfPlayers;
    }

    public GameStatus getStatus() {
        return status;
    }

    public void setStatus(GameStatus status) {
        this.status = status;
    }

    public List<PlayerColourMapping> getColourSlots() {
        return colourSlots;
    }

    public void setColourSlots(List<PlayerColourMapping> colourSlots) {
        this.colourSlots = colourSlots;
    }
}
