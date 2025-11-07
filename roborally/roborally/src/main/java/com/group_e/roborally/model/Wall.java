package com.group_e.roborally.model;

import jakarta.persistence.Entity;

@Entity
public class Wall extends BoardElement{

    private WallPosition wallPosition;

    public Wall(WallPosition wallPosition) {
        super();
        this.wallPosition = wallPosition;
        setType("wall");
    }

    public Wall() {}

    public WallPosition getWallPosition() {
        return wallPosition;
    }

    public void setWallPosition(WallPosition wallPosition) {
        this.wallPosition = wallPosition;
    }
}
