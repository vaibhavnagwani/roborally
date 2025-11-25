package com.group_e.roborally.services;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.group_e.roborally.dtos.PositionDTO;
import com.group_e.roborally.dtos.StructuredMovementStepDTO;
import com.group_e.roborally.dtos.StructuredPlayerMovementDTO;
import com.group_e.roborally.model.BoardElement;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Movement;
import com.group_e.roborally.model.Round;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.repositories.RoundRepo;

import jakarta.transaction.Transactional;

@Service
public class MovementService {

    @Autowired
    private MovementRepo movementRepo;

    @Autowired
    private RoundRepo roundRepo;

    public List<Command> getAllPossibleCommands(){
        return Arrays.stream(Command.values()).toList();
    }

    @Transactional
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

    public List<StructuredPlayerMovementDTO> structuredPlayerMovement(UUID roundId) {

        // 1. Fetch all movements for this round, sorted by orderInRound
        List<Movement> allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingInt(Movement::getOrderInRound))
                .toList();

        // 2. Group movements by player (BoardElement)
        Map<BoardElement, List<Movement>> movementsByPlayer =
                allMovementsInRound.stream()
                        .collect(Collectors.groupingBy(m -> m.getFrom().getBoardElement()));

        // 3. Convert to DTOs
        List<StructuredPlayerMovementDTO> result = new ArrayList<>();

        for (var entry : movementsByPlayer.entrySet()) {

            BoardElement player = entry.getKey();
            List<Movement> movements = entry.getValue();

            List<StructuredMovementStepDTO> steps = movements.stream()
                    .map(m -> {

                        // FROM position
                        int fromX = m.getFrom().getSpace().getX();
                        int fromY = m.getFrom().getSpace().getY();

                        // TO position (fallback = FROM)
                        int toX = m.getTo() != null ? m.getTo().getSpace().getX() : fromX;
                        int toY = m.getTo() != null ? m.getTo().getSpace().getY() : fromY;

                        return new StructuredMovementStepDTO(
                                m.getCommand(),
                                m.getOrderInRound(),
                                m.getCheckpointCnt(),
                                new PositionDTO(fromX, fromY),
                                new PositionDTO(toX, toY)
                        );
                    })
                    .toList();

            result.add(new StructuredPlayerMovementDTO(player.getId(), steps));
        }

        return result;
    }
}
