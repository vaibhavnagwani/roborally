package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.PlayerMovementDTO;
import com.group_e.roborally.dtos.SetRoundPhaseRequest;
import com.group_e.roborally.dtos.mappers.RoundMapper;
import com.group_e.roborally.dtos.responses.RoundInfoResponse;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.services.BoardElementPositionService;
import com.group_e.roborally.services.RoundService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.repository.Query;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@RestController
@RequestMapping("api/round")
public class RoundController {

    @Autowired
    private RoundService roundService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;

    @PostMapping
    public Round createRound(@RequestBody UUID gameId) {
        var round = roundService.createRound(gameId);
        return round;
    }

    @PutMapping
    public void setRoundPhase(@RequestBody SetRoundPhaseRequest setRoundPhaseRequest) {
        roundService.setRoundPhase(setRoundPhaseRequest.getGameId(), setRoundPhaseRequest.getRoundId(), setRoundPhaseRequest.getPhase());
    }

    @GetMapping("/player_moves")
    public List<PlayerMovementDTO> getPlayerMoves(@RequestParam UUID roundId) {
        return boardElementPositionService.getAllPlayerPositionsThroughRound(roundId);
    }

    @GetMapping("/view-round/{roundId}")
    public ResponseEntity<RoundInfoResponse> viewRound(@PathVariable UUID roundId) {
        try {
            Round round = roundService.getRoundById(roundId);
            RoundInfoResponse roundInfo = RoundMapper.INSTANCE.toRoundInfoResponse(round);
            return ResponseEntity.ok(roundInfo);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

}
