package com.group_e.roborally.webSocketTest;

import com.group_e.roborally.dtos.websocket.GameEvent;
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
        UUID gameId = UUID.randomUUID();
        ws.gameStatusChanged(gameId, "IN_PROGRESS");

        ArgumentCaptor<String> dest = ArgumentCaptor.forClass(String.class);
        ArgumentCaptor<Object> payload = ArgumentCaptor.forClass(Object.class);

        verify(template, times(1)).convertAndSend(dest.capture(), payload.capture());
        assertEquals("/topic/game/" + gameId, dest.getValue());

        Object body = payload.getValue();
        assertInstanceOf(GameEvent.class, body);
        GameEvent evt = (GameEvent) body;

        assertEquals("GAME_STATUS_CHANGED", evt.type()); // or evt.type() if it's a record
        assertEquals(gameId.toString(), evt.gameId());
        assertNotNull(evt.ts());

        assertInstanceOf(Map.class, evt.payload());
        Map<?, ?> pl = (Map<?, ?>) evt.payload();
        assertEquals("IN_PROGRESS", pl.get("status"));
    }

}
