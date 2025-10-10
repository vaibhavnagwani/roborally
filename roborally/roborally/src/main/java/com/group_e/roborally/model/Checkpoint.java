package com.group_e.roborally.model;

import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class Checkpoint extends BoardElement {
    private int number;

    public Checkpoint(int number) {
        super();
        this.number = number;
    }

    public Checkpoint() {}
}
