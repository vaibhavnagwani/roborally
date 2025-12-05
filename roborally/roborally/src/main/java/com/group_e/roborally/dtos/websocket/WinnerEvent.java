package com.group_e.roborally.dtos.websocket;

public record WinnerEvent(String type, String gameId, Object payload) {
}
