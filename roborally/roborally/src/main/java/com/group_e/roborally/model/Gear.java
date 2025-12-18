package com.group_e.roborally.model;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.OneToOne;

import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Entity
public class Gear extends BoardElement{

    @OneToOne(fetch = FetchType.EAGER)
    private Player assignedPlayer;
    private UUID playerId;

//    private Colour colour;

    public Gear(){
        setType("gear");
    }

    public Player getAssignedPlayer() {
        return assignedPlayer;
    }

    public void setAssignedPlayer(Player assignedPlayer) {
        this.assignedPlayer = assignedPlayer;
        this.playerId = assignedPlayer.getId();
    }

    public UUID getPlayerId() {
        return playerId;
    }

    public void setPlayerId(UUID playerId) {
        this.playerId = playerId;
    }
}
