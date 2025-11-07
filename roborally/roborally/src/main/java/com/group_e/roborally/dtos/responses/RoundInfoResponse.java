package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.model.Phase;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record RoundInfoResponse(
        UUID roundId,
        int roundNumber,
        Phase currentPhase,
        boolean isActive,
        Instant startedAt,
        List<PlayerInfo> players,
        int totalPlayers,
        int remainingPlayers
) {
    public record PlayerInfo(
            UUID playerId,
            String playerName,
            int priority,
            boolean isActive
    ) {}
}
