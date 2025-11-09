package com.group_e.roborally.services;

import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Movement;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.repositories.MovementRepo;
import jakarta.transaction.Transactional;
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

//    @Transactional
    public Movement  recordMovement(Round round, Command cmd, BoardElementPosition from, BoardElementPosition to, int orderInRound) {
        Movement m = new Movement();
        m.setRound(round);
        m.setCommand(cmd);
        m.setFrom(from);
        m.setTo(to);
        m.setOrderInRound(orderInRound);
        return movementRepo.save(m);
    }
}
