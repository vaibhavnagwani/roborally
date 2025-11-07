package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.BoardCellDto;
import com.group_e.roborally.dtos.responses.GetGameBoard;
import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.BoardElement;
import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.model.Round;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Mapper
public interface BoardMapper {
    BoardMapper INSTANCE = Mappers.getMapper(BoardMapper.class);

    @Mapping(source = "game.id", target = "gameId")
    @Mapping(source = "Id", target = "boardId")
    @Mapping(source = "game.owner.id", target = "ownerId")
    @Mapping(source = "game.status", target = "status")
    @Mapping(target = "latestRoundId", expression = "java(getLatestRoundId(board))")
    @Mapping(target = "board", expression = "java(buildBoardCells(board))")
    GetGameBoard gameBoardToGetGameBoard(Board board);

    default UUID getLatestRoundId(Board board) {
        return board.getGame().getRounds() == null || board.getGame().getRounds().isEmpty()
                ? null
                : board.getGame().getRounds().stream()
                .max(Comparator.comparingInt(Round::getRoundNumber))
                .map(Round::getId)
                .orElse(null);
    }

    // constructing the board grid
    default List<BoardCellDto> buildBoardCells(Board board) {
        var elementsById = board.getElements()
                .stream()
                .collect(Collectors.toMap(BoardElement::getId, e -> e));

        // positions must be searchable by spaceId (not boardElementId)
        var positionsBySpaceId = board.getPositions()
                .stream()
                .collect(Collectors.toMap(p -> p.getSpace().getId(), p -> p, (existing, replacement) -> replacement));



        return board.getSpaces()
                .stream()
                .map(space -> {
                    BoardCellDto dto = new BoardCellDto();
                    dto.x = space.getX();
                    dto.y = space.getY();
                    dto.spaceType = space.getSpaceType().toString();

                    var pos = positionsBySpaceId.get(space.getId());
//                    dto.position = pos;

                    if (pos != null) {
                        dto.element = elementsById.get(pos.getBoardElementId());
                    }

                    return dto;
                })
                .toList();
    }
}
