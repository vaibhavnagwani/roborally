package com.group_e.roborally.services;

import com.group_e.roborally.model.PlayerPosition;
import com.group_e.roborally.repositories.BoardRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class BoardService {

    @Autowired
    private BoardRepo boardRepo;

    public List<PlayerPosition> getPlayerPositionsOnBoard(UUID boardId) {
        var board = boardRepo.findById(boardId).orElseThrow();
        return board.getPositions();
    }
}
