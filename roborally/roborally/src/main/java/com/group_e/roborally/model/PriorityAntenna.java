package com.group_e.roborally.model;

import jakarta.persistence.Entity;

@Entity
public class PriorityAntenna extends BoardElement{

    public PriorityAntenna() {
        super();
        this.setType("priority_antenna");
    }
}
