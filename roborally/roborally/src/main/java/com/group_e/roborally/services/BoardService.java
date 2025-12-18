package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

import static java.util.Collections.max;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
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
    @Autowired
    private GameRepo gameRepo;
    @Autowired
    private SpaceRepo spaceRepo;

    public Board createBoardForTheGame(Game game, int width, int height) {
        Board board = new Board(width, height, game.getName());
        return boardRepo.save(board);
    }

    public List<BoardElementPosition> getPlayerPositionsOnBoard(UUID boardId) {
        var board = boardRepo.findById(boardId).orElseThrow();
        return board.getPositions();
    }

    public Board getBoardForGame(UUID gameId) {
        Game game = gameRepo.findById(gameId).orElseThrow();

        var board = game.getBoard();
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

        double maxStep = board.getPositions().stream()
                .filter(p -> p.getRoundNo() == maxRound)
                .mapToDouble(BoardElementPosition::getStep)
                .max()
                .orElseThrow();

        List<BoardElementPosition> latestPositionsForEachPlayer = board.getPositions().stream()
                .filter(p -> p.getRoundNo() == maxRound && p.getStep() == maxStep)
                .toList();

        return latestPositionsForEachPlayer;
    }

    public Board setSecondarySpaces(Board board, int wStart, int wEnd, int hStart, int hEnd) {
        for (int w = wStart; w <= wEnd; w++) {
            for (int h = hStart; h <= hEnd; h++) {
                // Find the space with matching coordinates
                int finalW = w;
                int finalH = h;
                board.getSpaces().stream()
                        .filter(s -> s.getX() == finalW && s.getY() == finalH)
                        .findFirst()
                        .ifPresent(s -> s.setSpaceType(SpaceType.SECONDARY));
            }
        }
        return boardRepo.save(board);
    }

    public void setEnergySpaceOnPosition(Board board, int x, int y) {
        var neededSpace = board.getSpaces().stream().filter(s -> s.getX() == x && s.getY() == y).findFirst().orElse(null);
        neededSpace.setSpaceType(SpaceType.ENERGY);
//        spaceRepo.save(neededSpace);
        boardRepo.save(board);
    }

    public void setCheckpointSpaceOnPosition(Board board, int x, int y) {
        var neededSpace = board.getSpaces().stream().filter(s -> s.getX() == x && s.getY() == y).findFirst().orElse(null);
        neededSpace.setSpaceType(SpaceType.CHECKPOINT);
//        spaceRepo.save(neededSpace);
        boardRepo.save(board);
    }
}
