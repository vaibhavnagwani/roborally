package com.group_e.roborally.model;

import jakarta.persistence.Entity;

@Entity
public class Pit extends BoardElement{
    public Pit() {
        super();
        setType("pit");
    }
}
