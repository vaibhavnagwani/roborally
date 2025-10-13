package com.group_e.roborally.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Space;
import com.group_e.roborally.repositories.BoardElementPositionRepo;
import com.group_e.roborally.repositories.SpaceRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PlayerPositionService {

    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;
    @Autowired
    private SpaceRepo spaceRepo;

    public BoardElementPosition addPlayerToPosition(Player player, Space space, int roundNo, int step, Board board) {
        BoardElementPosition boardElementPosition = new BoardElementPosition(player, space, roundNo, step, board);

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

    public Space getFreeSpaceInTheStartingArea(Board board) {
        int lastColumn = board.getWidth() - 1;
        int secondLastColumn = board.getWidth() - 2;

        // Find all occupied spaces in the last two columns
        Set<Space> occupiedSpaces = boardElementPositionRepo.findAll().stream()
                .filter(pp -> pp.getSpace().getBoard().getId().equals(board.getId()))
                .filter(pp -> {
                    int x = pp.getSpace().x;
                    return x == lastColumn || x == secondLastColumn;
                })
                .map(BoardElementPosition::getSpace)
                .collect(Collectors.toSet());

        // Find free spaces only in the last two columns
        List<Space> freeSpaces = board.getSpaces().stream()
                .filter(space -> {
                    int x = space.x;
                    return (x == lastColumn || x == secondLastColumn) && !occupiedSpaces.contains(space);
                })
                .toList();

        if (freeSpaces.isEmpty()) {
            throw new IllegalStateException("No free space in the last two columns of board " + board.getId());
        }

        // Pick one randomly
        Random random = new Random();
        return freeSpaces.get(random.nextInt(freeSpaces.size()));
    }

    public Space getSpaceByCoords(Board board, int x, int y) {
        return spaceRepo.findByBoard_IdAndXAndY(board.getId(), x, y).orElse(null);
    }

}
