package com.group_e.roborally.dtos;

public record CheckpointEvent(String type, String gameId, String checkpointId, String playerId) {
}
