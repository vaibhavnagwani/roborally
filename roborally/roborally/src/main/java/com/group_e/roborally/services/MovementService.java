package com.group_e.roborally.services;

import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Movement;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.config.WebSocketConfig;
import com.group_e.roborally.repositories.MovementRepo;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.List;
import java.util.Arrays;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.UUID;
import java.util.AbstractMap.SimpleEntry;

@Service
public class MovementService {

    @Autowired
    private MovementRepo movementRepo;
    @Autowired
    private WSService wsService;

    public List<Command> getAllPossibleCommands(){
        return Arrays.stream(Command.values()).toList();
    }

    public void sendPlayerMovement(String gameId, int roundNumber, String playerName,
                                     BoardElementPosition from, BoardElementPosition to) {
        // extract x and y from BoardElementPosition
        SimpleEntry<Integer, Integer> fromPos = new SimpleEntry<>(from.getSpace().getX(), from.getSpace().getY());
        SimpleEntry<Integer, Integer> toPos = new SimpleEntry<>(to.getSpace().getX(), to.getSpace().getY());

        wsService.playerMovementChanges(gameId, roundNumber, playerName,
                fromPos.getKey(), fromPos.getValue(),
                toPos.getKey(), toPos.getValue());
    }

    //    @Transactional
    public Movement recordMovement(Round round, Command cmd, BoardElementPosition from, BoardElementPosition to, int orderInRound) {
        Movement m = new Movement();
        m.setRound(round);
        m.setCommand(cmd);
        m.setFrom(from);
        m.setTo(to);
        m.setOrderInRound(orderInRound);
        return movementRepo.save(m);
    }
}
