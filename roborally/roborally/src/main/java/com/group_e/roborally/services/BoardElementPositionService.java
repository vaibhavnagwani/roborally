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

}
