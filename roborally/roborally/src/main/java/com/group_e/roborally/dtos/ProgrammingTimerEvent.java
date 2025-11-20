package com.group_e.roborally.dtos;

import java.time.Instant;

public record ProgrammingTimerEvent(String type, String gameId, Integer remainingSeconds, Instant ts) {
}

