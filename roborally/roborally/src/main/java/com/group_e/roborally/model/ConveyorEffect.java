package com.group_e.roborally.model;

import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public record ConveyorEffect(
        UUID playerId,
        Space targetSpace,
        boolean rotated,
        ConveyorBelt conveyor
) {}

