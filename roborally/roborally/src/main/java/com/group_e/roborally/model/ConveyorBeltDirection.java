package com.group_e.roborally.model;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public enum ConveyorBeltDirection{
    SOUTH,
    NORTH,
    EAST,
    WEST,
    SOUTH_SOUTH, // double move
    SOUTH_WEST,// double move
    SOUTH_EAST,// double move
    NORTH_WEST,// double move
    NORTH_EAST,// double move
    NORTH_NORTH,// double move
    WEST_WEST,// double move
    WEST_NORTH,// double move
    WEST_SOUTH,// double move
    EAST_SOUTH,// double move
    EAST_NORTH,// double move
    EAST_EAST,// double move
    GO_WEST_TURN_SOUTH,
    GO_WEST_TURN_NORTH,
    GO_EAST_TURN_NORTH,
    GO_EAST_TURN_SOUTH,
    GO_SOUTH_TURN_EAST,
    GO_SOUTH_TURN_WEST,
    GO_NORTH_TURN_EAST,
    GO_NORTH_TURN_WEST,
}