package com.group_e.roborally.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Checkpoint;
import com.group_e.roborally.model.Space;
import com.group_e.roborally.repositories.BoardElementRepo;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.repositories.BoardElementPositionRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

import static java.util.Collections.max;

@Service
public class BoardService {

    @Autowired
    private BoardRepo boardRepo;
    @Autowired
    private BoardElementPositionRepo boardElementPositionRepo;
    @Autowired
    private PlayerPositionService playerPositionService;
    @Autowired
    private BoardElementRepo boardElementRepo;

    public Board createBoardForTheGame(Game game, int width, int height) {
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

    public void addCheckpointsToBoard(Board board, int numberOfCheckpoints) {
        var freeSpace = playerPositionService.getFreeSpaceInGameBoardArea(board);
        for (int i = 1; i <= numberOfCheckpoints; i++) {
            var checkpoint = new Checkpoint(i);
            checkpoint.setBoard(board);
            boardElementRepo.save(checkpoint);
            var boardElementPosition = new BoardElementPosition(checkpoint, freeSpace, 1, 1, board);
            board.getPositions().add(boardElementPosition);
            freeSpace.getPositions().add(boardElementPosition);
            boardElementPositionRepo.save(boardElementPosition);
            freeSpace = playerPositionService.getFreeSpaceInGameBoardArea(board);
            board.addElement(checkpoint);
        }
        boardRepo.save(board);
    }

    public List<BoardElementPosition> getLatestPositionsForPlayers(UUID boardId) {
        var board = boardRepo.findById(boardId).orElseThrow();

        int maxRound = board.getPositions().stream()
                .mapToInt(BoardElementPosition::getRoundNo)
                .max()
                .orElseThrow();

        int maxStep = board.getPositions().stream()
                .filter(p -> p.getRoundNo() == maxRound)
                .mapToInt(BoardElementPosition::getStep)
                .max()
                .orElseThrow();

        List<BoardElementPosition> latestPositionsForEachPlayer = board.getPositions().stream()
                .filter(p -> p.getRoundNo() == maxRound && p.getStep() == maxStep)
                .toList();

        return latestPositionsForEachPlayer;
    }
}
