package com.group_e.roborally.model;

import jakarta.persistence.Entity;

/**
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */

@Entity
public class Pit extends BoardElement{
    public Pit() {
        super();
        setType("pit");
    }
}
