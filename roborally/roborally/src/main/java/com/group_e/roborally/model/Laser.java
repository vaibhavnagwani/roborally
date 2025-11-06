package com.group_e.roborally.model;

import jakarta.persistence.Entity;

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
