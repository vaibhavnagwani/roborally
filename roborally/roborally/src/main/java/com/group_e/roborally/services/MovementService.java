package com.group_e.roborally.services;

import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Movement;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.Comparator;
import java.util.stream.Collectors;

@Service
public class MovementService {

    @Autowired
    private MovementRepo movementRepo;

    @Autowired
    private RoundRepo roundRepo;

    public List<Command> getAllPossibleCommands(){
        return Arrays.stream(Command.values()).toList();
    }

//    @Transactional
    public Movement recordMovement(Round round, Command cmd, BoardElementPosition from, BoardElementPosition to, int orderInRound, String playerName, int checkpointCnt) {
        Movement m = new Movement();
        m.setRound(round);
        m.setCommand(cmd);
        m.setFrom(from);
        m.setTo(to);
        m.setOrderInRound(orderInRound);
        m.setPlayerName(playerName);
        m.setCheckpointCnt(checkpointCnt);
        return movementRepo.save(m);
    }

    public Map<String, Object> getStructuredMovementsByRoundNumber() {
        int latestRoundNumber = roundRepo.findAll().stream()
                .mapToInt(Round::getRoundNumber)
                .max()
                .orElse(0);

        List<Movement> allMovements = movementRepo.findAll().stream()
                .filter(m -> m.getRound() != null && m.getRound().getRoundNumber() == latestRoundNumber)
                .sorted(Comparator.comparingInt(Movement::getOrderInRound))
                .toList();

        Map<String, List<Map<String, Object>>> playerMovements = allMovements.stream()
                .collect(Collectors.groupingBy(
                        Movement::getPlayerName,
                        LinkedHashMap::new,
                        Collectors.mapping(m -> {
                            Map<String, Object> info = new LinkedHashMap<>();
                            info.put("command", m.getCommand());
                            info.put("stepNumber", m.getOrderInRound());
                            info.put("checkpointCnt", m.getCheckpointCnt());

                            if (m.getFrom() != null && m.getFrom().getSpace() != null) {
                                info.put("from", Map.of(
                                        "x", m.getFrom().getSpace().getX(),
                                        "y", m.getFrom().getSpace().getY()
                                ));
                            }

                            if (m.getTo() != null && m.getTo().getSpace() != null) {
                                info.put("to", Map.of(
                                        "x", m.getTo().getSpace().getX(),
                                        "y", m.getTo().getSpace().getY()
                                ));
                            }

                            return info;
                        }, Collectors.toList())
                ));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("roundNumber", latestRoundNumber);
        result.put("playerCount", playerMovements.size());
        result.put("players", playerMovements);
        return result;
    }
}
