package com.group_e.roborally.dtos.websocket;

import java.time.Instant;

public record GameEvent(String type, String gameId, Object payload, Instant ts) {}