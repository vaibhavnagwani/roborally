package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.group_e.roborally.dtos.StructuredPlayerMovementDTO;
import com.group_e.roborally.dtos.StructuredMovementStepDTO;
import com.group_e.roborally.dtos.PositionDTO;

import java.util.Arrays;
import java.util.List;
import java.util.ArrayList;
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

    @Transactional
    public Movement recordMovement(Round round, Command cmd, BoardElementPosition from, BoardElementPosition to, int orderInRound, String playerName) {
        Movement m = new Movement();
        m.setRound(round);
        m.setCommand(cmd);
        m.setFrom(from);
        m.setTo(to);
        m.setOrderInRound(orderInRound);
        m.setPlayerName(playerName);
        return movementRepo.save(m);
    }

    @Transactional
    public List<StructuredPlayerMovementDTO> structuredPlayerMovement(UUID roundId) {

        // Fetch and sort movements for this round
        List<Movement> allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingInt(Movement::getOrderInRound))
                .toList();

        // Group by player
        Map<BoardElement, List<Movement>> movementsByPlayer =
                allMovementsInRound.stream()
                        .collect(Collectors.groupingBy(m -> m.getFrom().getBoardElement()));

        List<StructuredPlayerMovementDTO> result = new ArrayList<>();

        for (var entry : movementsByPlayer.entrySet()) {
            Player player = (Player) entry.getKey();
            List<Movement> movements = entry.getValue();

            // We simulate heading changes for display purposes
            Heading simulatedHeading = player.getHeading();

            List<StructuredMovementStepDTO> steps = new ArrayList<>();

            for (Movement m : movements) {

                int fromX = m.getFrom().getSpace().getX();
                int fromY = m.getFrom().getSpace().getY();
                int toX = m.getTo() != null ? m.getTo().getSpace().getX() : fromX;
                int toY = m.getTo() != null ? m.getTo().getSpace().getY() : fromY;

                Command cmd = m.getCommand();

                // --- Heading before / after this command ---
                switch (cmd) {
                    case LEFT -> simulatedHeading = simulatedHeading.prev();
                    case RIGHT -> simulatedHeading = simulatedHeading.next();
                    case U_TURN -> simulatedHeading = simulatedHeading.next().next();
                    default -> {
                        // movement commands do not change heading here
                    }
                }

                steps.add(new StructuredMovementStepDTO(
                        cmd,
                        m.getOrderInRound(),
                        player.getNextCheckpoint()-1,
                        simulatedHeading,
                        new PositionDTO(fromX, fromY),
                        new PositionDTO(toX, toY)
                ));
            }

            result.add(new StructuredPlayerMovementDTO(player.getId(), steps));
        }

        return result;
    }
}