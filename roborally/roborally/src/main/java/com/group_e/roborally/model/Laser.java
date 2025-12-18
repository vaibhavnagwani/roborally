package com.group_e.roborally.model;

import jakarta.persistence.Entity;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Entity
public class Laser extends BoardElement{

    public Heading heading;

    public Laser(){
        super();
        this.setType("laser");
        this.heading = Heading.NORTH;
    }

    public Heading getHeading() {
        return heading;
    }

    public void setHeading(Heading heading) {
        this.heading = heading;
    }
}
