package com.group_e.roborally.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.PlayerPosition;
import com.group_e.roborally.model.Space;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.repositories.PlayerPositionRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PlayerPositionService {

    @Autowired
    private PlayerPositionRepo playerPositionRepo;

    public PlayerPosition addPlayerToPosition(Player player, Space space, int roundNo, int time, Board board) {
        PlayerPosition playerPosition = new PlayerPosition(player, space, roundNo, time, board);

        // maintain bidirectional relationship
        board.getPositions().add(playerPosition);
        space.getPositions().add(playerPosition);
        player.getPositions().add(playerPosition);

        return playerPositionRepo.save(playerPosition);
    }

    public Space getFreeSpaceOnBoard(Board board) {
        // Get all occupied spaces on this board
        Set<Space> occupiedSpaces = playerPositionRepo.findAll().stream()
                .filter(pp -> pp.getSpace().getBoard().getId().equals(board.getId()))
                .map(PlayerPosition::getSpace)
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
