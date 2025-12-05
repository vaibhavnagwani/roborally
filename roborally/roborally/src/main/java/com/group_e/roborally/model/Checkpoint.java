package com.group_e.roborally.model;

import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class Checkpoint extends BoardElement {
    private int checkpointNumber;

    public Checkpoint(int checkpointNumber) {
        super();
        this.checkpointNumber = checkpointNumber;
        this.setType("checkpoint");
    }

    public Checkpoint() {
        super();
        this.setType("checkpoint");
    }

    public int getNumber() { return checkpointNumber; }

    public void setNumber(int checkpointNumber) { this.checkpointNumber = checkpointNumber; }

    public int getCheckpointNumber() {
        return checkpointNumber;
    }

    public void setCheckpointNumber(int checkpointNumber) {
        this.checkpointNumber = checkpointNumber;
    }
}
