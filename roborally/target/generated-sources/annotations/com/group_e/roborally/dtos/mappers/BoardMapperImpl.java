package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.GetGameBoard;
import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.GameStatus;
import com.group_e.roborally.model.User;
import java.util.UUID;
import javax.annotation.processing.Generated;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-11-18T11:14:13+0100",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 21.0.8 (Microsoft)"
)
public class BoardMapperImpl implements BoardMapper {

    @Override
    public GetGameBoard gameBoardToGetGameBoard(Board board) {
        if ( board == null ) {
            return null;
        }

        GetGameBoard getGameBoard = new GetGameBoard();

        getGameBoard.setGameId( boardGameId( board ) );
        getGameBoard.setBoardId( board.Id );
        getGameBoard.setOwnerId( boardGameOwnerId( board ) );
        getGameBoard.setStatus( boardGameStatus( board ) );
        getGameBoard.setHeight( board.getHeight() );
        getGameBoard.setWidth( board.getWidth() );
        getGameBoard.setBoardName( board.getBoardName() );

        getGameBoard.setLatestRoundId( getLatestRoundId(board) );
        getGameBoard.setSpaces( buildBoardCells(board) );
        getGameBoard.setColourUsers( toColourUsers(board) );

        return getGameBoard;
    }

    private UUID boardGameId(Board board) {
        if ( board == null ) {
            return null;
        }
        Game game = board.getGame();
        if ( game == null ) {
            return null;
        }
        UUID id = game.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private UUID boardGameOwnerId(Board board) {
        if ( board == null ) {
            return null;
        }
        Game game = board.getGame();
        if ( game == null ) {
            return null;
        }
        User owner = game.getOwner();
        if ( owner == null ) {
            return null;
        }
        UUID id = owner.getId();
        if ( id == null ) {
            return null;
        }
        return id;
    }

    private GameStatus boardGameStatus(Board board) {
        if ( board == null ) {
            return null;
        }
        Game game = board.getGame();
        if ( game == null ) {
            return null;
        }
        GameStatus status = game.getStatus();
        if ( status == null ) {
            return null;
        }
        return status;
    }
}
