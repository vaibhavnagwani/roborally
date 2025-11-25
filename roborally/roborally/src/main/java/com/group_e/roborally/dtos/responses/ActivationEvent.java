package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.model.Player;

import java.util.List;
import java.util.UUID;

public record ActivationEvent(UUID gameId, List<Player> players) {}
