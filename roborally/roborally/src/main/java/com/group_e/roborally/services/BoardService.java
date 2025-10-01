package com.group_e.roborally.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.repositories.BoardRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class BoardService {

    @Autowired
    private BoardRepo boardRepo;

    public Board createBoardForTheGame(Game game, int width, int height){
        Board board = new Board(width, height, game.getName());
        return boardRepo.save(board);
    }

    public List<BoardElementPosition> getPlayerPositionsOnBoard(UUID boardId) {
        var board = boardRepo.findById(boardId).orElseThrow();
        return board.getPositions();
    }

    public Board getBoardForGame(UUID gameId) {
        var board = boardRepo.findAll().stream().filter(b->b.getGame().getId().equals(gameId)).findFirst().get();
        return board;
    }
}
