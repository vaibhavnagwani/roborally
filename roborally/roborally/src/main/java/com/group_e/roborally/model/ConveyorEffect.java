package com.group_e.roborally.model;

import java.util.UUID;

public record ConveyorEffect(
        UUID playerId,
        Space targetSpace,
        boolean rotated,
        ConveyorBelt conveyor
) {}

