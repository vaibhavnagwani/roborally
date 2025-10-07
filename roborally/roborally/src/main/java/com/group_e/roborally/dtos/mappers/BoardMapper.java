package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.GetGameBoard;
import com.group_e.roborally.model.Board;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper
public interface BoardMapper {
    BoardMapper INSTANCE = Mappers.getMapper(BoardMapper.class);

    @Mapping(source = "game.id", target = "gameId")
    @Mapping(source = "Id", target = "boardId")
    @Mapping(source = "game.owner.id", target = "ownerId")
    @Mapping(source = "game.status", target = "status")
    GetGameBoard gameBoardToGetGameBoard(Board board);
}
