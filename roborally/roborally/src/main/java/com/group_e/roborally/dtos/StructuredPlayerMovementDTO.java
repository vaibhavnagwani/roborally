package com.group_e.roborally.dtos;

import java.util.List;
import java.util.UUID;

public record StructuredPlayerMovementDTO(
        UUID playerId,
        List<StructuredMovementStepDTO> movements
) {}
