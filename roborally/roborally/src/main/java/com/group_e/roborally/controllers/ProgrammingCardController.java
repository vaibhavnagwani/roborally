package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.responses.ProgrammingCardWS;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Map;   // ✅ THIS IS THE IMPORTANT IMPORT

@Controller
public class ProgrammingCardController {

    private final SimpMessagingTemplate messagingTemplate;

    public ProgrammingCardController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/game/{gameId}/programming")
    public void handleProgrammingCards(
            @DestinationVariable String gameId,
            @Payload ProgrammingCardWS payload
    ) {
        // Wrap so frontend can detect the type
        Map<String, Object> message = Map.of(
                "type", "PROGRAMMING_CARD_SUBMITTED",
                "payload", payload
        );

        messagingTemplate.convertAndSend(
                "/topic/game/" + gameId + "/programming",
                message
        );
    }
}
