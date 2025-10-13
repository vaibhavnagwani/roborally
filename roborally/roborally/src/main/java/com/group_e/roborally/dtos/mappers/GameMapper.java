package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.CreateGameResponse;
import com.group_e.roborally.dtos.responses.StartGameResponse;
import com.group_e.roborally.model.Game;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;


@Mapper
public interface GameMapper {
    GameMapper INSTANCE = Mappers.getMapper(GameMapper.class);

    @Mapping(source = "board.colourSlots", target = "colourSlots")
    CreateGameResponse toResponse(Game game);

    @Mapping(source = "id", target = "id") // entity.getId() → dto.setId()
    @Mapping(source = "owner.id", target = "ownerId") // entity.getOwner().getId() → dto.setOwnerId()
    StartGameResponse toGameStartedResponse(Game game);
}