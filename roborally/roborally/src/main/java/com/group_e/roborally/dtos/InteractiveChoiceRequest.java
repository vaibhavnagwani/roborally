package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
public class InteractiveChoiceRequest {
    private UUID gameId;
    private UUID playerId;
    private UUID roundId;
    private int cardIndex;
    private List<Command> options;
    private String cardType;
    private List<PlayerPositionSnapshot> currentPlayerPositions;

    public InteractiveChoiceRequest(){}

    public InteractiveChoiceRequest(UUID gameId, UUID playerId, UUID roundId, int cardIndex, List<Command> options, String cardType, List<PlayerPositionSnapshot> currentPlayerPositions) {
        this.gameId = gameId;
        this.playerId = playerId;
        this.roundId = roundId;
        this.cardIndex = cardIndex;
        this.options = options;
        this.cardType = cardType;
        this.currentPlayerPositions = currentPlayerPositions;
    }

    public UUID getGameId() {
        return gameId;
    }

    public void setGameId(UUID gameId) {
        this.gameId = gameId;
    }

    public UUID getPlayerId() {
        return playerId;
    }

    public void setPlayerId(UUID playerId) {
        this.playerId = playerId;
    }

    public UUID getRoundId() {
        return roundId;
    }

    public void setRoundId(UUID roundId) {
        this.roundId = roundId;
    }

    public int getCardIndex() {
        return cardIndex;
    }

    public void setCardIndex(int cardIndex) {
        this.cardIndex = cardIndex;
    }

    public List<Command> getOptions() {
        return options;
    }

    public void setOptions(List<Command> options) {
        this.options = options;
    }

    public String getCardType() {
        return cardType;
    }

    public void setCardType(String cardType) {
        this.cardType = cardType;
    }

    public List<PlayerPositionSnapshot> getCurrentPlayerPositions() { return currentPlayerPositions; }

    public void setCurrentPlayerPositions(List<PlayerPositionSnapshot> currentPlayerPositions) { this.currentPlayerPositions = currentPlayerPositions; }
}