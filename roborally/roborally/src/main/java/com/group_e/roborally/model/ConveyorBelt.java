package com.group_e.roborally.model;

import jakarta.persistence.Entity;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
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
