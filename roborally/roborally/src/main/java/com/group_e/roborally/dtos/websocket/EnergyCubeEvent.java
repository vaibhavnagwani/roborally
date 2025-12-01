package com.group_e.roborally.dtos.websocket;

public record EnergyCubeEvent(String type, String gameId, String cubeId, String playerId) {
}
