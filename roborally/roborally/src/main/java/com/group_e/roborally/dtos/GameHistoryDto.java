package com.group_e.roborally.dtos;

import java.time.Instant;
import java.util.UUID;

public class GameHistoryDto {

    private UUID gameId;
    private Instant startTime;
    private Instant endTime;
    private long durationSeconds;
    private int roundsPlayed;

    public GameHistoryDto(Instant startTime, Instant endTime, long durationSeconds, int roundsPlayed, UUID gameId){
        this.startTime = startTime;
        this.endTime = endTime;
        this.durationSeconds = durationSeconds;
        this.roundsPlayed = roundsPlayed;
        this.gameId = gameId;
    }

    public Instant getStartTime() {
        return startTime;
    }

    public Instant getEndTime() {
        return endTime;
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
