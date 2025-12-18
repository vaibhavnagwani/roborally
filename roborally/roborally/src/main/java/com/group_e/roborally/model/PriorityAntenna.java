package com.group_e.roborally.model;

import jakarta.persistence.Entity;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Entity
public class PriorityAntenna extends BoardElement{

    public PriorityAntenna() {
        super();
        this.setType("priority_antenna");
    }
}
