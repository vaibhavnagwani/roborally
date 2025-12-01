package com.group_e.roborally.dtos.websocket;

import java.time.Instant;

public record RoundEvent(String type, String gameId, String roundId, String phase, Instant ts) {

}
