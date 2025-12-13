package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
public class InteractiveChoiceResponse {
    private UUID playerId;
    private UUID roundId;
    private int cardIndex;
    private Command chosenCommand;

    public InteractiveChoiceResponse(){}

    public InteractiveChoiceResponse(UUID playerId, UUID roundId, int cardIndex, Command chosenCommand) {
        this.playerId = playerId;
        this.roundId = roundId;
        this.cardIndex = cardIndex;
        this.chosenCommand = chosenCommand;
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

    public Command getChosenCommand() {
        return chosenCommand;
    }

    public void setChosenCommand(Command chosenCommand) {
        this.chosenCommand = chosenCommand;
    }
}