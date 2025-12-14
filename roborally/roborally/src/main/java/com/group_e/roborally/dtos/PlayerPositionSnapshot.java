package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Heading;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PlayerPositionSnapshot {
    private UUID playerId;
    private String playerName;
    private int x;
    private int y;
    private Heading heading;
}

