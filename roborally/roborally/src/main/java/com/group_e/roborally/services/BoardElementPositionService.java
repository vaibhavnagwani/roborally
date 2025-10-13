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

    @Transactional
    public BoardElementPosition createNewBoardElementPositionFromPreviousSpaceState(BoardElementPosition previousPosition, Space newSpace, int step) {
        BoardElement element = previousPosition.getBoardElement();
        int roundNo = previousPosition.getRoundNo();
        Board board = previousPosition.getBoard();
        BoardElementPosition pos = new BoardElementPosition(element, newSpace, roundNo, step, board);
        return boardElementPositionRepo.save(pos);
    }

    public BoardElementPosition getBoardElementPositionForASpecificRound(UUID boardElementId, UUID roundId){
        Round round = roundRepo.findById(roundId).orElseThrow(() -> new IllegalArgumentException("Round not found with ID: "+roundId));
        int roundNo = round.getRoundNumber();
        return boardElementPositionRepo.findFirstByBoardElement_IdAndRoundNoOrderByStepDesc(boardElementId, roundNo)
                .orElseThrow(() -> new IllegalStateException("BoardElementPosition not found for element "+boardElementId+" in round "+roundNo));
    }
}
