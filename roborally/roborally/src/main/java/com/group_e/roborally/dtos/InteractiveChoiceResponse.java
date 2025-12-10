package com.group_e.roborally.dtos;

import com.group_e.roborally.model.Command;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class InteractiveChoiceResponse {
    private UUID playerId;
    private UUID roundId;
    private int cardIndex;
    private Command chosenCommand;
}