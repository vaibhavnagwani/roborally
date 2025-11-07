package com.group_e.roborally.model;

import jakarta.persistence.Entity;

@Entity
public class EnergyCube extends BoardElement{

    public boolean isTaken = false;

    public EnergyCube(){
        super();
        this.setType("energy_cube");
    }

    public boolean isTaken() {
        return isTaken;
    }

    public void setTaken(boolean taken) {
        isTaken = taken;
    }
}
