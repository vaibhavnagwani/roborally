package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;
import java.util.List;

public record RegisterCardsRequest(
        List<Command> selectedCards,
        List<Command> discardedCards)

{

    public RegisterCardsRequest {
        // Defensive copies to ensure immutability
        selectedCards = selectedCards == null ? List.of() : List.copyOf(selectedCards);
        discardedCards = discardedCards == null ? List.of() : List.copyOf(discardedCards);
    }
}