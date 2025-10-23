package com.group_e.roborally.services;

import com.group_e.roborally.dtos.PlayerMovementDTO;
import com.group_e.roborally.dtos.PositionTransitionDTO;
import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementPositionRepo;
import com.group_e.roborally.repositories.MovementRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class BoardElementPositionService {

    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;

    @Autowired
    private RoundRepo roundRepo;

    @Autowired
    private MovementRepo movementRepo;

    public BoardElementPosition createNewBoardElementPositionFromPreviousSpaceState(BoardElementPosition previousPosition, Space newSpace, int roundNo, int step) {
        BoardElement element = previousPosition.getBoardElement();
        Board board = previousPosition.getBoard();
        BoardElementPosition pos = new BoardElementPosition(element, newSpace, roundNo, step, board);
        return boardElementPositionRepo.save(pos);
    }

    public BoardElementPosition getBoardElementPositionForASpecificRound(UUID boardElementId, UUID roundId) {
        return boardElementPositionRepo.findFirstByBoardElement_IdOrderByIdDesc(boardElementId)
                .orElseThrow(() -> new IllegalStateException(
                        "No BoardElementPosition found for element " + boardElementId));
    }

    public void saveBoardElementPosition(BoardElementPosition boardElementPosition) {
        boardElementPositionRepo.save(boardElementPosition);
    }

    public List<PlayerMovementDTO> getAllPlayerPositionsThroughRound(UUID roundId) {
        // 1. Fetch all movements for this round, sorted by orderInRound
        List<Movement> allMovementsInRound = movementRepo.findAll().stream()
                .filter(m -> m.getRound().getId().equals(roundId))
                .sorted(Comparator.comparingInt(Movement::getOrderInRound))
                .toList();

        // 2. Group movements by player (BoardElement)
        Map<BoardElement, List<Movement>> movementsByPlayer = allMovementsInRound.stream()
                .collect(Collectors.groupingBy(m -> m.getFrom().getBoardElement()));

        // 3. Build DTOs for each player
        List<PlayerMovementDTO> result = new ArrayList<>();

        for (var entry : movementsByPlayer.entrySet()) {
            BoardElement player = entry.getKey();
            List<Movement> movements = entry.getValue();

            List<PositionTransitionDTO> transitions = movements.stream()
                    .map(m -> new PositionTransitionDTO(
                            m.getFrom().getSpace().getId(),
                            m.getTo() != null ? m.getTo().getSpace().getId() : null
                    ))
                    .toList();

            result.add(new PlayerMovementDTO(player.getId(), transitions));
        }

        return result;
    }


}
