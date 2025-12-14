package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.CreateGameResponse;
import com.group_e.roborally.dtos.responses.StartGameResponse;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Lobby;
import com.group_e.roborally.model.User;
import java.util.UUID;
import javax.annotation.processing.Generated;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-12-14T18:17:56+0100",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 21.0.9 (Microsoft)"
)
public class GameMapperImpl implements GameMapper {

    private final BoardMapper boardMapper = BoardMapper.INSTANCE;

    @Override
    public CreateGameResponse toResponse(Game game) {
        if ( game == null ) {
            return null;
        }

        CreateGameResponse createGameResponse = new CreateGameResponse();

        createGameResponse.setLobbyId( gameLobbyId( game ) );
        createGameResponse.setId( game.getId() );
        createGameResponse.setName( game.getName() );
        createGameResponse.setOwner( game.getOwner() );
        createGameResponse.setNumberOfPlayers( game.getNumberOfPlayers() );
        createGameResponse.setStatus( game.getStatus() );

        createGameResponse.setColourUsers( toColourPlayerMap(game.getBoard().getColourSlots()) );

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
        startGameResponse.setBoard( boardMapper.gameBoardToGetGameBoard( game.getBoard() ) );
        startGameResponse.setName( game.getName() );
        startGameResponse.setStatus( game.getStatus() );

        return startGameResponse;
    }

    private UUID gameLobbyId(Game game) {
        if ( game == null ) {
            return null;
        }
        Lobby lobby = game.getLobby();
        if ( lobby == null ) {
            return null;
        }
        UUID id = lobby.getId();
        if ( id == null ) {
            return null;
        }
        return id;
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
