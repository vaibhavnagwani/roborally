package com.group_e.roborally.dtos;

import java.time.Instant;
import java.util.UUID;

public class GameHistoryDto {

    private UUID gameId;
    private Instant startTime;
    private Instant currentRoundTime;
    private long durationSeconds;
    private int roundsPlayed;

    public GameHistoryDto(UUID gameId, Instant startTime, Instant currentRoundTime, long durationSeconds, int roundsPlayed){
        this.gameId = gameId;
        this.startTime = startTime;
        this.currentRoundTime = currentRoundTime;
        this.durationSeconds = durationSeconds;
        this.roundsPlayed = roundsPlayed;
    }

    public Instant getStartTime() {
        return startTime;
    }

    public Instant getCurrentRoundTime() {
        return currentRoundTime;
    }

    public long getDurationSeconds() {
        return durationSeconds;
    }

    public int getRoundsPlayed() {
        return roundsPlayed;
    }

    public UUID getGameId() {
        return gameId;
    }
}
