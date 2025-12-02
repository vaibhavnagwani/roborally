package com.group_e.roborally.config;

import com.group_e.roborally.services.RoundService;
import com.group_e.roborally.services.TimerService;
import com.group_e.roborally.services.WSService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

import java.util.Map;
import java.util.UUID;

@Configuration
@EnableScheduling
public class ScheduledConfig {

    @Autowired
    private TimerService timerService;

    @Autowired
    private WSService wsService;

    @Autowired
    private RoundService roundService;

    /**
     * Run every second to check and update active timers
     */
    @Scheduled(fixedRate = 1000)
    public void updateTimers() {
        Map<UUID, TimerService.TimerState> activeTimers = timerService.getActiveTimers();
        
        for (Map.Entry<UUID, TimerService.TimerState> entry : activeTimers.entrySet()) {
            UUID gameId = entry.getKey();
            TimerService.TimerState state = entry.getValue();
            
            // Skip if timer is not active
            if (state == null || !state.isActive()) {
                continue;
            }
            
            // Check if timer has expired
            if (timerService.isExpired(gameId)) {
                // Timer expired - auto-submit for unsubmitted players
                try {
                    timerService.stopTimer(gameId);
                    wsService.timerExpired(gameId);
                    roundService.autoSubmitForUnsubmittedPlayers(gameId);
                } catch (Exception e) {
                    // Log error but continue processing other timers
                    System.err.println("Error handling timer expiration for game " + gameId + ": " + e.getMessage());
                    e.printStackTrace();
                }
            } else {
                // Timer still active - broadcast update
                Integer remaining = timerService.getRemainingSeconds(gameId);
                if (remaining != null) {
                    wsService.timerUpdate(gameId, remaining);
                }
            }
        }
    }
}

