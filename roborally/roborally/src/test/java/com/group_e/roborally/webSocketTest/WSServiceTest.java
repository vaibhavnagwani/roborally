package com.group_e.roborally.webSocketTest;

import com.group_e.roborally.dtos.GameEvent;
import com.group_e.roborally.services.WSService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WSServiceTest {

    @Mock
    SimpMessagingTemplate template;

    WSService ws;

    @BeforeEach
    void setUp() {
        ws = new WSService(template);
    }

    @Test
    void gameStatusChanged_emitsStatusEnvelopeToGameTopic() {
        String gameId = UUID.randomUUID().toString();
        ws.gameStatusChanged(gameId, "IN_PROGRESS");

        ArgumentCaptor<String> dest = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<Object> payload = ArgumentCaptor.forClass(Object.class);

        verify(template, times(1)).convertAndSend(dest.capture(), payload.capture());
        assertEquals("/topic/game/" + gameId, dest.getValue());

        Object body = payload.getValue();
        assertInstanceOf(GameEvent.class, body);
        GameEvent evt = (GameEvent) body;

        assertEquals("GAME_STATUS_CHANGED", evt.type());   // or evt.type() if it's a record
        assertEquals(gameId, evt.gameId());
        assertNotNull(evt.ts());

        assertInstanceOf(Map.class, evt.payload());
        Map<?, ?> pl = (Map<?, ?>) evt.payload();
        assertEquals("IN_PROGRESS", pl.get("status"));
    }

    @Test
    void sendGameStatus_legacyPublishesPlainStringAndEnvelope() {
        String gameId = UUID.randomUUID().toString();
        ws.sendGameStatus(gameId, "IN_PROGRESS");

        ArgumentCaptor<String> dest = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<Object> body = ArgumentCaptor.forClass(Object.class);
        verify(template, times(2)).convertAndSend(dest.capture(), body.capture());

        // 1) legacy string
        assertEquals("/topic/game-status/" + gameId, dest.getAllValues().get(0));
        assertEquals("IN_PROGRESS", body.getAllValues().get(0));

        // 2) DTO envelope
        assertEquals("/topic/game/" + gameId, dest.getAllValues().get(1));
        assertInstanceOf(GameEvent.class, body.getAllValues().get(1));
        GameEvent evt = (GameEvent) body.getAllValues().get(1);
        Map<?,?> pl = (Map<?,?>) evt.payload();
        assertEquals("IN_PROGRESS", pl.get("status"));
    }
}
