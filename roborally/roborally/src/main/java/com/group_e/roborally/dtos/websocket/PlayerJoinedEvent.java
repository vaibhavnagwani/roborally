package com.group_e.roborally.dtos.websocket;

import java.time.Instant;
import java.util.UUID;

public record PlayerJoinedEvent(
        String type,
        UUID gameId,
        UUID userId,
        String username,
        String colour,
        int currentPlayerCount,
        int maxPlayers,
        Instant ts
) {
}
