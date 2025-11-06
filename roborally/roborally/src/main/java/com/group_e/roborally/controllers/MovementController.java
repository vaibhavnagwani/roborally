package com.group_e.roborally.controllers;

import com.group_e.roborally.model.Command;
import com.group_e.roborally.services.MovementService;
import com.group_e.roborally.model.BoardElementPosition;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.List;
import java.util.UUID;
import java.util.Collections;
import java.util.AbstractMap.SimpleEntry;

@RestController
@RequestMapping("api/movement")
public class MovementController {

    @Autowired
    private MovementService movementService;

    @GetMapping("/commands")
    public List<Command> getAllPossibleCommands() {
        return movementService.getAllPossibleCommands();
    }

    @GetMapping("/movementHistory")
    public Map<String, List<SimpleEntry<SimpleEntry<Integer, Integer>, SimpleEntry<Integer, Integer>>>> getMovementHistoryForRound(
            int roundNumber
    ) {
        // Get everything for one round — all players included
        Map<Integer, Map<String, List<SimpleEntry<SimpleEntry<Integer, Integer>, SimpleEntry<Integer, Integer>>>>> allMovements =
                movementService.getAllRecordedMovements();

        // Return only the selected round (or empty if not found)
        return allMovements.getOrDefault(roundNumber, Collections.emptyMap());
    }
}
