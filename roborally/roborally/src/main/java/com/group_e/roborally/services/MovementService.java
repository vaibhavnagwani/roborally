package com.group_e.roborally.services;

import com.group_e.roborally.model.Command;
import com.group_e.roborally.repositories.MovementRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class MovementService {

    @Autowired
    private MovementRepo movementRepo;

    public List<Command> getAllPossibleCommands(){
        return Arrays.stream(Command.values()).toList();
    }
}
