package com.group_e.roborally.model;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.OneToOne;

@Entity
public class Gear extends BoardElement{

    @OneToOne(fetch = FetchType.EAGER)
    private Player assignedPlayer;

//    private Colour colour;

    public Gear(){
        setType("gear");
    }

    public Player getAssignedPlayer() {
        return assignedPlayer;
    }

    public void setAssignedPlayer(Player assignedPlayer) {
        this.assignedPlayer = assignedPlayer;
    }
}
