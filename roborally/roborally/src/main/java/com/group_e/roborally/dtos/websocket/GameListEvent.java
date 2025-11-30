package com.group_e.roborally.dtos.websocket;

import java.time.Instant;
import java.util.UUID;

public record GameListEvent(String type, UUID gameId, Object payload, Instant ts) {
}
