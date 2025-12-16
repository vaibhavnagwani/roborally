package com.group_e.roborally.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.Instant;

@Service
public class ProgrammingTimerService {
    private final RoundService roundService;
    private final WSService wsService;

    @Autowired
    public ProgrammingTimerService(RoundService rs, WSService wsService) {
        this.roundService = rs;
        this.wsService = wsService;
    }

    @Scheduled(fixedRate = 1000)
    public void checkTimers() {
        var rounds = roundService.getAllActiveProgrammingRounds();
        Instant now = Instant.now();

        for (var round : rounds) {
            if (round.isTimerStarted()
                    && round.getProgrammingEndTime() != null
                    && now.isAfter(round.getProgrammingEndTime())) {

                wsService.programmingTimeExpired(
                        round.getGame().getId(),
                        round.getId()
                );

                roundService.forceProgrammingEnd(round.getId());
            }
        }
    }
}
