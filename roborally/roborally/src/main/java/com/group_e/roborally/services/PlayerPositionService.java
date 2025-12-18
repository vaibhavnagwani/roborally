package com.group_e.roborally.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Space;
import com.group_e.roborally.repositories.BoardElementPositionRepo;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.repositories.SpaceRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */

@Service
public class PlayerPositionService {

    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;
    @Autowired
    private SpaceRepo spaceRepo;
    @Autowired
    private BoardRepo boardRepo;

    @Transactional
    public BoardElementPosition addPlayerToPosition(Player player, Space space, int roundNumber, int stepNumber, Board board) {
        Board managedBoard = boardRepo.findById(board.getId())
                .orElseThrow(() -> new IllegalStateException("Board not found"));

        BoardElementPosition position = new BoardElementPosition(player, space, roundNumber, stepNumber, managedBoard);
        boardElementPositionRepo.save(position);

        space.getPositions().add(position);
        spaceRepo.save(space);

        managedBoard.getPositions().add(position);
        boardRepo.save(managedBoard);

        return position;
    }


    public Space getFreeSpaceInGameBoardArea(Board board) {
        int firstColumn = 0;
        int lastGameBoardColumn = board.getWidth() - 3;

        Set<Space> occupiedSpaces = boardElementPositionRepo.findAll().stream()
                .filter(pp -> pp.getSpace().getBoard().getId().equals(board.getId()))
                .map(BoardElementPosition::getSpace)
                .collect(Collectors.toSet());

        List<Space> freeSpaces = board.getSpaces().stream()
                .filter(space -> {
                    int x = space.x;
                    return (x >= firstColumn && x <= lastGameBoardColumn) && !occupiedSpaces.contains(space);
                })
                .toList();

        if (freeSpaces.isEmpty()) {
            throw new IllegalStateException("No free space in the game board area of board " + board.getId());
        }

        Random random = new Random();
        return freeSpaces.get(random.nextInt(freeSpaces.size()));
    }

}
