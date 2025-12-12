package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class InteractiveChoiceRequest {
    private UUID gameId;
    private UUID playerId;
    private UUID roundId;
    private int cardIndex;
    private List<Command> options;
    private String cardType;
}