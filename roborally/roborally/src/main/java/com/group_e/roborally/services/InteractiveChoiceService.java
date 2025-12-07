package com.group_e.roborally.services;

import com.group_e.roborally.dtos.InteractiveChoiceRequest;
import com.group_e.roborally.dtos.InteractiveChoiceResponse;
import com.group_e.roborally.model.Command;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.*;

@Service
public class InteractiveChoiceService {

    @Autowired
    private WSService wsService;
    private volatile Command lastReturnedCommand;
    private final Map<String, CompletableFuture<Command>> pendingChoices = new ConcurrentHashMap<>();

    private String buildKey(UUID playerId, UUID roundId, int cardIndex) {
        return playerId + ":" + roundId + ":" + cardIndex;
    }

    public Command requestPlayerChoice(InteractiveChoiceRequest request, long timeoutSeconds) {
        String key = buildKey(request.getPlayerId(), request.getRoundId(), request.getCardIndex());
        CompletableFuture<Command> future = new CompletableFuture<>();
        pendingChoices.put(key, future);

        // Send WS message to client
        wsService.sendInteractiveChoiceRequest(request);

        try {
            Command result = future.get(timeoutSeconds, TimeUnit.SECONDS);
            this.lastReturnedCommand = result; // Store the result
            return result;
        } catch (TimeoutException e) {
            // Default to first option if timeout
            return request.getOptions().getFirst();
        } catch (Exception e) {
            throw new RuntimeException("Failed to get interactive choice", e);
        } finally {
            pendingChoices.remove(key);
        }


    }
    public Command getLastReturnedCommand() {
        return lastReturnedCommand;
    }
    public void receivePlayerChoice(InteractiveChoiceResponse response) {
        String key = buildKey(response.getPlayerId(), response.getRoundId(), response.getCardIndex());
        CompletableFuture<Command> future = pendingChoices.get(key);
        if (future != null) {
            future.complete(response.getChosenCommand());
        }
    }
}