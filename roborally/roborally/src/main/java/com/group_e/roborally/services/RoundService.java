package com.group_e.roborally.services;

import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Phase;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.repositories.RoundRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
public class RoundService {

    @Autowired
    private PlayerMatService playerMatService;
    @Autowired
    private RoundRepo roundRepo;

    public Round startRound(Game game, Instant now) {
        // Next round number (1 if none yet)
        int nextNo = roundRepo.findTopByGame_IdOrderByRoundNumberDesc(game.getId())
                .map(r -> r.getRoundNumber() + 1)
                .orElse(1);

        // Mark any existing round inactive (optional; safe to skip if you only ever create one)
        roundRepo.findByGame_IdAndActiveTrue(game.getId())
                .ifPresent(r -> r.setActive(false));

        Round round = new Round(game, nextNo, now);
        round.setActive(true);
        round.setPhase(Phase.PROGRAMMING);
        return roundRepo.save(round);   // persist and get an id
    }



    public void endRound(Round round) {
        round.setActive(false);
        roundRepo.save(round);
    }

    public Round getActiveRound(UUID gameId) {
        return roundRepo.findByGame_IdAndActiveTrue(gameId)
                .orElseThrow(() -> new IllegalStateException("No active round for game " + gameId));

    }
}
