package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementPositionRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class BoardElementPositionService {

    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;

    @Autowired
    private RoundRepo roundRepo;

//    @Transactional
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

//        var existentRoundMovements = round.getMovements().stream().
//                filter(m -> m.getFrom().getBoardElement().getId() == boardElementId)
//                .toList();
//
//        // Case 1: First ever round, no moves yet
//        if (roundNo == 1 && existentRoundMovements.isEmpty()) {
//            return boardElementPositionRepo.findInitialPosition(boardElementId);
//        }
//
//        // Case 2: No moves yet in this round (so we need the last move from the previous one)
//        if (existentRoundMovements.isEmpty()) {
//            return boardElementPositionRepo.findLastPositionBeforeRound(boardElementId, roundNo)
//                    .orElseThrow(() -> new IllegalStateException(
//                            "No previous position found for element " + boardElementId + " before round " + roundNo));
//        }
//
//        // Case 3: Normal case — get last position in current round
//        return boardElementPositionRepo.findFirstByBoardElement_IdAndRoundNoOrderByStepDesc(boardElementId, roundNo)
//                .orElseThrow(() -> new IllegalStateException(
//                        "BoardElementPosition not found for element " + boardElementId + " in round " + roundNo));
    }

    public void saveBoardElementPosition(BoardElementPosition boardElementPosition) {
        boardElementPositionRepo.save(boardElementPosition);
    }

}
