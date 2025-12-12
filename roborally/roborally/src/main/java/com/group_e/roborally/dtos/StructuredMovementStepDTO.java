package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Heading;

import java.util.UUID;

public record StructuredMovementStepDTO(
        UUID playerId,
        Command command,
        double stepNumber,
        Heading heading,
        PositionDTO from,
        PositionDTO to
) {}