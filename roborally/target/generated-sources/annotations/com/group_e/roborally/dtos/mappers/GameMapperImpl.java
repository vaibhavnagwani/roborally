package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.CreateGameResponse;
import com.group_e.roborally.dtos.responses.StartGameResponse;
import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.PlayerColourMapping;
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
public class GameMapperImpl implements GameMapper {

    @Override
    public CreateGameResponse toResponse(Game game) {
        if ( game == null ) {
            return null;
        }

        CreateGameResponse createGameResponse = new CreateGameResponse();

        List<PlayerColourMapping> colourSlots = gameBoardColourSlots( game );
        List<PlayerColourMapping> list = colourSlots;
        if ( list != null ) {
            createGameResponse.setColourSlots( new ArrayList<PlayerColourMapping>( list ) );
        }
        createGameResponse.setId( game.getId() );
        createGameResponse.setName( game.getName() );
        createGameResponse.setOwner( game.getOwner() );
        createGameResponse.setNumberOfPlayers( game.getNumberOfPlayers() );
        createGameResponse.setStatus( game.getStatus() );

        return createGameResponse;
    }

    @Override
    public StartGameResponse toGameStartedResponse(Game game) {
        if ( game == null ) {
            return null;
        }

        StartGameResponse startGameResponse = new StartGameResponse();

        startGameResponse.setId( game.getId() );
        startGameResponse.setOwnerId( gameOwnerId( game ) );
        startGameResponse.setName( game.getName() );
        startGameResponse.setStatus( game.getStatus() );
        startGameResponse.setBoard( game.getBoard() );

        return startGameResponse;
    }

    private List<PlayerColourMapping> gameBoardColourSlots(Game game) {
        if ( game == null ) {
            return null;
        }
        Board board = game.getBoard();
        if ( board == null ) {
            return null;
        }
        List<PlayerColourMapping> colourSlots = board.getColourSlots();
        if ( colourSlots == null ) {
            return null;
        }
        return colourSlots;
    }

    private UUID gameOwnerId(Game game) {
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
}
