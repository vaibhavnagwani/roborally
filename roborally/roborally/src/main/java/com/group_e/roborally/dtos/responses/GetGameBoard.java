package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.dtos.boardElementDtos.SpaceDto;
import com.group_e.roborally.model.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class GetGameBoard {
    private UUID gameId;
    private UUID boardId;
    private UUID ownerId;
    private GameStatus status;
    private int height;
    private int width;
    private String boardName;
    private UUID latestRoundId;
    private List<SpaceDto> spaces;
    private Phase roundPhase;

    private Map<Colour, BoardPlayerRepresentationDto> colourUsers;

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

    public List<SpaceDto> getSpaces() {
        return spaces;
    }

    public void setSpaces(List<SpaceDto> spaces) {
        this.spaces = spaces;
    }

    public UUID getLatestRoundId() {
        return latestRoundId;
    }

    public void setLatestRoundId(UUID latestRoundId) {
        this.latestRoundId = latestRoundId;
    }


    public Map<Colour, BoardPlayerRepresentationDto> getColourUsers() {
        return colourUsers;
    }

    public void setColourUsers(Map<Colour, BoardPlayerRepresentationDto> colourUsers) {
        this.colourUsers = colourUsers;
    }

    public Phase getRoundPhase() {
        return roundPhase;
    }

    public void setRoundPhase(Phase roundPhase) {
        this.roundPhase = roundPhase;
    }
}

