package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.model.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class CreateGameResponse {
    private UUID Id;
    private UUID lobbyId;
    private String name;
    private User owner;
    private int numberOfPlayers;
    private GameStatus status;
    private Map<Colour, User> colourUsers;
//    private List<PlayerColourMapping> colourSlots = new ArrayList<>();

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

    public UUID getLobbyId() {
        return lobbyId;
    }

    public void setLobbyId(UUID lobbyId) {
        this.lobbyId = lobbyId;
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

    public Map<Colour, User> getColourUsers() {
        return colourUsers;
    }

    public void setColourUsers(Map<Colour, User> colourUsers) {
        this.colourUsers = colourUsers;
    }
}
