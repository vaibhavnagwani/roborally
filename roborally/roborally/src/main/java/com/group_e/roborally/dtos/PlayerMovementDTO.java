package com.group_e.roborally.dtos;

import java.util.List;
import java.util.UUID;

public record PlayerMovementDTO(UUID playerId, List<PositionTransitionDTO> movements) {}
