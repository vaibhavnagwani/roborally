package com.group_e.roborally.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Space;
import com.group_e.roborally.repositories.BoardElementPositionRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PlayerPositionService {

    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;

    public BoardElementPosition addPlayerToPosition(Player player, Space space, int roundNo, int time, Board board) {
        BoardElementPosition boardElementPosition = new BoardElementPosition(player, space, roundNo, time, board);

        // maintain bidirectional relationship
        board.getPositions().add(boardElementPosition);
        space.getPositions().add(boardElementPosition);
//        player.getPositions().add(boardElementPosition);

        return boardElementPositionRepo.save(boardElementPosition);
    }

    public Space getFreeSpaceOnBoard(Board board) {
        // Get all occupied spaces on this board
        Set<Space> occupiedSpaces = boardElementPositionRepo.findAll().stream()
                .filter(pp -> pp.getSpace().getBoard().getId().equals(board.getId()))
                .map(BoardElementPosition::getSpace)
                .collect(Collectors.toSet());

        // Collect all free spaces
        List<Space> freeSpaces = board.getSpaces().stream()
                .filter(space -> !occupiedSpaces.contains(space))
                .toList();

        if (freeSpaces.isEmpty()) {
            throw new IllegalStateException("No free space on board " + board.getId());
        }

        // Pick one randomly
        Random random = new Random();
        return freeSpaces.get(random.nextInt(freeSpaces.size()));
    }


}
