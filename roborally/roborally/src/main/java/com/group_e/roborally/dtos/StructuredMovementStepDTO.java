package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;

public record StructuredMovementStepDTO(
        Command command,
        int stepNumber,
        int checkpointCnt,
        PositionDTO from,
        PositionDTO to
) {}