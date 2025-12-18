package com.group_e.roborally.dtos.boardElementDtos;

import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class PlayerDto extends BoardElementDto {
    public String name;
    public String heading;
    public String colour;
    public UUID userId;
    public int checkpointsPassed;
}