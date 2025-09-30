package com.group_e.roborally.services;

import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Phase;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.repositories.RoundRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class RoundService {
    @Autowired
    private RoundRepo roundRepo;

    public Round createRound(Game game, int roundNumber) {
        var now = Instant.now();

        Round round = new Round(game, roundNumber, now);
        return roundRepo.save(round);
    }

    public void setRoundPhase(Round round, Phase phase) {
        round.setPhase(phase);
        roundRepo.save(round);
    }
}
