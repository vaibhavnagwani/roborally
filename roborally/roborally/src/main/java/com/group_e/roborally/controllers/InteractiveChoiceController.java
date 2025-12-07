package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.InteractiveChoiceResponse;
import com.group_e.roborally.services.InteractiveChoiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

@Controller
public class InteractiveChoiceController {

    @Autowired
    private InteractiveChoiceService interactiveChoiceService;

    @MessageMapping("/game/{gameId}/interactive-choice-response")
    public void handleInteractiveChoice(@Payload InteractiveChoiceResponse response) {
        interactiveChoiceService.receivePlayerChoice(response);
    }
}