package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.dtos.BoardCellDto;
import com.group_e.roborally.model.*;

import java.util.List;
import java.util.UUID;

public class GetGameBoard {
    private UUID gameId;
    private UUID boardId;
    private UUID ownerId;
    private GameStatus status;
    private int height;
    private int width;
    private String boardName;

//    private List<BoardElement> elements;
//    private List<Space> spaces;
//    private List<BoardElementPosition> positions;

    private List<BoardCellDto> board; // <-- NEW
    private Phase phase;
    private UUID latestRoundId;

    public UUID getGameId() {
        return gameId;
    }

    public void setGameId(UUID gameId) {
        this.gameId = gameId;
    }

    public UUID getBoardId() {
        return boardId;
    }

    public void setBoardId(UUID boardId) {
        this.boardId = boardId;
    }

    public UUID getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(UUID ownerId) {
        this.ownerId = ownerId;
    }

    public GameStatus getStatus() {
        return status;
    }

    public void setStatus(GameStatus status) {
        this.status = status;
    }

    public int getHeight() {
        return height;
    }

    public void setHeight(int height) {
        this.height = height;
    }

    public int getWidth() {
        return width;
    }

    public void setWidth(int width) {
        this.width = width;
    }

    public String getBoardName() {
        return boardName;
    }

    public void setBoardName(String boardName) {
        this.boardName = boardName;
    }

//    public List<BoardElement> getElements() {
//        return elements;
//    }
//
//    public void setElements(List<BoardElement> elements) {
//        this.elements = elements;
//    }
//
//    public List<Space> getSpaces() {
//        return spaces;
//    }
//
//    public void setSpaces(List<Space> spaces) {
//        this.spaces = spaces;
//    }
//
//    public List<BoardElementPosition> getPositions() {
//        return positions;
//    }
//
//    public void setPositions(List<BoardElementPosition> positions) {
//        this.positions = positions;
//    }

    public List<BoardCellDto> getBoard() {
        return board;
    }

    public void setBoard(List<BoardCellDto> board) {
        this.board = board;
    }

    public Phase getPhase() {
        return phase;
    }

    public void setPhase(Phase phase) {
        this.phase = phase;
    }

    public UUID getLatestRoundId() {
        return latestRoundId;
    }

    public void setLatestRoundId(UUID latestRoundId) {
        this.latestRoundId = latestRoundId;
    }
}
