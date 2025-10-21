package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.GetGameBoard;
import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Round;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.Comparator;
import java.util.UUID;

@Mapper
public interface BoardMapper {
    BoardMapper INSTANCE = Mappers.getMapper(BoardMapper.class);

    @Mapping(source = "game.id", target = "gameId")
    @Mapping(source = "Id", target = "boardId")
    @Mapping(source = "game.owner.id", target = "ownerId")
    @Mapping(source = "game.status", target = "status")
    @Mapping(target = "latestRoundId", expression = "java(getLatestRoundId(board))")
    GetGameBoard gameBoardToGetGameBoard(Board board);

    default UUID getLatestRoundId(Board board) {
        return board.getGame().getRounds() == null || board.getGame().getRounds().isEmpty()
                ? null
                : board.getGame().getRounds().stream()
                .max(Comparator.comparingInt(Round::getRoundNumber))
                .map(Round::getId)
                .orElse(null);
    }
}
