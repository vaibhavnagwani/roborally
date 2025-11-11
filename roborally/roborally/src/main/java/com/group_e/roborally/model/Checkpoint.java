package com.group_e.roborally.model;

import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class Checkpoint extends BoardElement {
    private int number;
    public boolean isReached = false;

    public Checkpoint(int number) {
        super();
        this.number = number;
        this.setType("checkpoint");
    }

    public Checkpoint() {
        super();
        this.setType("checkpoint");
    }

    public int getNumber() { return number; }

    public void setNumber(int number) { this.number = number; }

    public boolean isReached() { return isReached; }

    public void setReached(boolean reached) { isReached = reached; }
}
