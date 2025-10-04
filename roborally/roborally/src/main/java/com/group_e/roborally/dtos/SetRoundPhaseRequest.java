package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Phase;

import java.util.UUID;

public class SetRoundPhaseRequest {
    private UUID gameId;
    private UUID roundId;
    private Phase phase;

    public UUID getGameId() {
        return gameId;
    }

    public void setGameId(UUID gameId) {
        this.gameId = gameId;
    }

    public UUID getRoundId() {
        return roundId;
    }

    public void setRoundId(UUID roundId) {
        this.roundId = roundId;
    }

    public Phase getPhase() {
        return phase;
    }

    public void setPhase(Phase phase) {
        this.phase = phase;
    }
}
