package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.group_e.roborally.dtos.StructuredMovementStepDTO;
import com.group_e.roborally.dtos.PositionDTO;

import java.util.Arrays;
import java.util.List;
import java.util.ArrayList;
import java.util.UUID;
import java.util.Comparator;

/**
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */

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
    public Movement recordMovement(Round round, Command cmd, BoardElementPosition from, BoardElementPosition to, double orderInRound, String playerName, Heading finalHeading) {
        Movement m = new Movement();
        m.setRound(round);
        m.setCommand(cmd);
        m.setFrom(from);
        m.setTo(to);
        m.setOrderInRound(orderInRound);
        m.setPlayerName(playerName);
        m.setFinalHeading(finalHeading);
        return movementRepo.save(m);
    }

    @Transactional
    public List<StructuredMovementStepDTO> structuredPlayerMovement(UUID roundId) {

        // Get all movements for the round, ordered by Movement.id ascending
        List<Movement> allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparing(Movement::getId))
                .toList();

        List<StructuredMovementStepDTO> steps = new ArrayList<>();

        // Walk movements in id-ascending order and produce a flat list of steps
        for (Movement m : allMovementsInRound) {
            Player player = (Player) m.getFrom().getBoardElement();
            UUID playerId = player.getId();

            int fromX = m.getFrom().getSpace().getX();
            int fromY = m.getFrom().getSpace().getY();
            int toX = m.getTo() != null ? m.getTo().getSpace().getX() : fromX;
            int toY = m.getTo() != null ? m.getTo().getSpace().getY() : fromY;

            steps.add(new StructuredMovementStepDTO(
                    playerId,
                    m.getCommand(),
                    m.getOrderInRound(),
                    m.getFinalHeading(),
                    new PositionDTO(fromX, fromY),
                    new PositionDTO(toX, toY)
            ));
        }

        return steps;
    }
}
