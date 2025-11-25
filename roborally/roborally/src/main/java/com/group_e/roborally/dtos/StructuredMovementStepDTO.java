package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Heading;

import java.util.List;

public record StructuredMovementStepDTO(
        Command command,
        int stepNumber,
        int checkpointCnt,
        Heading heading,
        List<String> effects,
        PositionDTO from,
        PositionDTO to
) {}