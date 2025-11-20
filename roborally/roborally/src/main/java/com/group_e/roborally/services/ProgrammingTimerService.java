package com.group_e.roborally.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class ProgrammingTimerService {

    private final Map<UUID, TimerState> activeTimers = new ConcurrentHashMap<>();
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(10);
    private static final int TIMER_DURATION_SECONDS = 30;

    @Autowired
    private WSService wsService;

    @Autowired
    @Lazy
    private RoundService roundService;

    private static class TimerState {
        final ScheduledFuture<?> updateTask;
        final ScheduledFuture<?> expirationTask;
        final AtomicInteger remainingSeconds;

        TimerState(ScheduledFuture<?> updateTask, ScheduledFuture<?> expirationTask, int initialSeconds) {
            this.updateTask = updateTask;
            this.expirationTask = expirationTask;
            this.remainingSeconds = new AtomicInteger(initialSeconds);
        }
    }

    /**
     * Start a 30-second countdown timer for a game's programming phase.
     * If a timer is already running for this game, it will be cancelled and replaced.
     */
    public void startTimer(UUID gameId) {
        // Cancel existing timer if any
        cancelTimer(gameId);

        // Send timer started event
        wsService.programmingTimerStarted(gameId, TIMER_DURATION_SECONDS);

        AtomicInteger remaining = new AtomicInteger(TIMER_DURATION_SECONDS);

        // Schedule countdown updates every second
        ScheduledFuture<?> updateTask = scheduler.scheduleAtFixedRate(
            () -> {
                int current = remaining.decrementAndGet();
                if (current > 0) {
                    wsService.programmingTimerUpdate(gameId, current);
                }
            },
            1, // initial delay
            1, // period
            TimeUnit.SECONDS
        );

        // Schedule expiration task
        ScheduledFuture<?> expirationTask = scheduler.schedule(
            () -> {
                activeTimers.remove(gameId);
                wsService.programmingTimerExpired(gameId);
                // Force submit all players who haven't submitted
                try {
                    roundService.forceSubmitAllPlayers(gameId);
                } catch (Exception e) {
                    System.err.println("Error forcing submission for game " + gameId + ": " + e.getMessage());
                }
            },
            TIMER_DURATION_SECONDS,
            TimeUnit.SECONDS
        );

        // Store both tasks
        activeTimers.put(gameId, new TimerState(updateTask, expirationTask, TIMER_DURATION_SECONDS));
    }

    /**
     * Cancel the timer for a game if it exists.
     */
    public void cancelTimer(UUID gameId) {
        TimerState state = activeTimers.remove(gameId);
        if (state != null) {
            if (!state.updateTask.isDone()) {
                state.updateTask.cancel(false);
            }
            if (!state.expirationTask.isDone()) {
                state.expirationTask.cancel(false);
            }
        }
    }

    /**
     * Check if a timer is currently running for a game.
     */
    public boolean isTimerRunning(UUID gameId) {
        TimerState state = activeTimers.get(gameId);
        return state != null && !state.expirationTask.isDone();
    }
}

