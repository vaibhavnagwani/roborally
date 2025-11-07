package com.group_e.roborally.model;

import jakarta.persistence.Entity;

@Entity
public class ConveyorBelt extends BoardElement{

    private ConveyorBeltDirection direction;

    public ConveyorBelt(ConveyorBeltDirection direction){
        this.direction = direction;
        setType("conveyor_belt");
    }
    public ConveyorBelt(){
        setType("conveyor_belt");
    }

    public ConveyorBeltDirection getDirection() {
        return direction;
    }

    public void setDirection(ConveyorBeltDirection direction) {
        this.direction = direction;
    }
}
