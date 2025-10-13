package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.SetRoundPhaseRequest;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.services.RoundService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("api/round")
public class RoundController {

    @Autowired
    private RoundService roundService;

    @PostMapping
    public Round createRound(@RequestBody UUID gameId) {
        var round = roundService.createRound(gameId);
        return round;
    }

    @PutMapping
    public void setRoundPhase(@RequestBody SetRoundPhaseRequest setRoundPhaseRequest) {
        roundService.setRoundPhase(setRoundPhaseRequest.getGameId(), setRoundPhaseRequest.getRoundId(), setRoundPhaseRequest.getPhase());

    }
}
