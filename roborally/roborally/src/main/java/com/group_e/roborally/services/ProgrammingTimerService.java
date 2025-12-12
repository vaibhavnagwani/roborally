package com.group_e.roborally.services;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.Instant;

@Service
public class ProgrammingTimerService {

    private final RoundService roundService;

    public ProgrammingTimerService(RoundService rs) {
        this.roundService = rs;
    }

    @Scheduled(fixedRate = 1000)
    public void checkTimers() {
        var rounds = roundService.getAllActiveProgrammingRounds();
        Instant now = Instant.now();

        for (var round : rounds) {
            if (round.isTimerStarted() &&
                    round.getProgrammingEndTime() != null &&
                    now.isAfter(round.getProgrammingEndTime())) {

                roundService.forceProgrammingEnd(round.getId());
            }
        }
    }
}
