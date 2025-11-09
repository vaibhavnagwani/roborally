package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.GetGameBoard;
import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.BoardElement;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.GameStatus;
import com.group_e.roborally.model.Space;
import com.group_e.roborally.model.User;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import javax.annotation.processing.Generated;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-11-08T18:35:57+0100",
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
        List<BoardElement> list = board.getElements();
        if ( list != null ) {
            getGameBoard.setElements( new ArrayList<BoardElement>( list ) );
        }
        List<Space> list1 = board.getSpaces();
        if ( list1 != null ) {
            getGameBoard.setSpaces( new ArrayList<Space>( list1 ) );
        }
        List<BoardElementPosition> list2 = board.getPositions();
        if ( list2 != null ) {
            getGameBoard.setPositions( new ArrayList<BoardElementPosition>( list2 ) );
        }

        getGameBoard.setLatestRoundId( getLatestRoundId(board) );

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
