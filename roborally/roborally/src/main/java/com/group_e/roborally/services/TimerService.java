package com.group_e.roborally.services;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TimerService {
    
    public static class TimerState {
        private final UUID roundId;
        private final Instant startTime;
        private final int durationSeconds;
        private boolean isActive;
        
        public TimerState(UUID roundId, Instant startTime, int durationSeconds) {
            this.roundId = roundId;
            this.startTime = startTime;
            this.durationSeconds = durationSeconds;
            this.isActive = true;
        }
        
        public UUID getRoundId() {
            return roundId;
        }
        
        public Instant getStartTime() {
            return startTime;
        }
        
        public int getDurationSeconds() {
            return durationSeconds;
        }
        
        public boolean isActive() {
            return isActive;
        }
        
        public void setActive(boolean active) {
            this.isActive = active;
        }
    }
    
    private final Map<UUID, TimerState> timers = new ConcurrentHashMap<>();
    private static final int TIMER_DURATION_SECONDS = 30;
    
    /**
     * Start timer for a game/round when first player submits
     */
    public synchronized void startTimer(UUID gameId, UUID roundId) {
        // Only start if no timer exists or timer is for a different round
        TimerState existing = timers.get(gameId);
        if (existing == null || !existing.getRoundId().equals(roundId)) {
            timers.put(gameId, new TimerState(roundId, Instant.now(), TIMER_DURATION_SECONDS));
        }
    }
    
    /**
     * Get remaining seconds for a game's timer
     */
    public Integer getRemainingSeconds(UUID gameId) {
        TimerState state = timers.get(gameId);
        if (state == null || !state.isActive()) {
            return null;
        }
        
        long elapsedSeconds = Instant.now().getEpochSecond() - state.getStartTime().getEpochSecond();
        int remaining = state.getDurationSeconds() - (int) elapsedSeconds;
        return Math.max(0, remaining);
    }
    
    /**
     * Check if timer has expired
     */
    public boolean isExpired(UUID gameId) {
        Integer remaining = getRemainingSeconds(gameId);
        return remaining != null && remaining <= 0;
    }
    
    /**
     * Stop timer (when all players submit early or phase changes)
     */
    public synchronized void stopTimer(UUID gameId) {
        TimerState state = timers.get(gameId);
        if (state != null) {
            state.setActive(false);
        }
    }
    
    /**
     * Reset timer for new round (clears old timer state)
     */
    public synchronized void resetTimer(UUID gameId) {
        timers.remove(gameId);
    }
    
    /**
     * Check if timer is active for a game
     */
    public boolean isTimerActive(UUID gameId) {
        TimerState state = timers.get(gameId);
        return state != null && state.isActive() && !isExpired(gameId);
    }
    
    /**
     * Get all active game IDs (for scheduled task)
     */
    public Map<UUID, TimerState> getActiveTimers() {
        return new ConcurrentHashMap<>(timers);
    }
    
    /**
     * Get timer state for a specific game (for scheduled task)
     */
    public TimerState getTimerState(UUID gameId) {
        return timers.get(gameId);
    }
}
