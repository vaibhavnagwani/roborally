package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.StructuredMovementStepDTO;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.services.MovementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.UUID;

import java.util.List;
import java.util.Map;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@RestController
@RequestMapping("api/movement")
public class MovementController {

    @Autowired
    private MovementService movementService;

    @GetMapping("/commands")
    public List<Command> getAllPossibleCommands() {
        return movementService.getAllPossibleCommands();
    }

    @GetMapping("/structured-moves")
    public List<StructuredMovementStepDTO> getMovementHistory(@RequestParam UUID roundId) {
        return movementService.structuredPlayerMovement(roundId);
    }
}
