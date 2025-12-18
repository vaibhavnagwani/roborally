package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.BoardCellDto;
import com.group_e.roborally.dtos.boardElementDtos.*;
import com.group_e.roborally.dtos.responses.BoardPlayerRepresentationDto;
import com.group_e.roborally.dtos.responses.GetGameBoard;
import com.group_e.roborally.model.*;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.*;
import java.util.stream.Collectors;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Mapper
public interface BoardMapper {
    BoardMapper INSTANCE = Mappers.getMapper(BoardMapper.class);

    @Mapping(source = "game.id", target = "gameId")
    @Mapping(source = "Id", target = "boardId")
    @Mapping(source = "game.owner.id", target = "ownerId")
    @Mapping(source = "game.status", target = "status")
    @Mapping(target = "latestRoundId", expression = "java(getLatestRoundId(board))")
    @Mapping(target = "spaces", expression = "java(buildBoardCells(board))")
    @Mapping(target = "colourUsers", expression = "java(toColourUsers(board))")
    @Mapping(target= "roundPhase", expression = "java(getLatestRoundPhase(board))")
    GetGameBoard gameBoardToGetGameBoard(Board board);


    default List<SpaceDto> buildBoardCells(Board board) {
        var elements = board.getElements();
        var positions = board.getPositions();

        // store latest per player
        Map<UUID, BoardElementPosition> latest = new HashMap<>();

        // also store non-player positions directly
        List<BoardElementPosition> nonPlayerPositions = new ArrayList<>();

        for (var pos : positions) {
            var element = pos.getBoardElement();

            if (element instanceof Player player) {
                latest.merge(
                        player.getId(),
                        pos,
                        (oldPos, newPos) -> {
                            if (newPos.getRoundNo() > oldPos.getRoundNo()) return newPos;
                            if (newPos.getRoundNo() < oldPos.getRoundNo()) return oldPos;
//                            return newPos.getStep() >= oldPos.getStep() ? newPos : oldPos;
                            return newPos.getId() >= oldPos.getId() ? newPos : oldPos;
                        }
                );
            } else {
                nonPlayerPositions.add(pos);
            }
        }

        // Now merge latest player positions + non-player positions
        nonPlayerPositions.addAll(latest.values());

        return board.getSpaces()
                .stream()
                .map(space -> toSpaceDto(space, elements, nonPlayerPositions))
                .toList();
    }

    default SpaceDto toSpaceDto(Space space, List<BoardElement> allElements, List<BoardElementPosition> positions) {

        SpaceDto dto = new SpaceDto();
        dto.x = space.getX();
        dto.y = space.getY();
        dto.spaceType = space.getSpaceType().name();

        // Find all board elements occupying this space
        dto.elements = positions.stream()
                .filter(p -> p.getSpace() != null && p.getSpace().getId() == space.getId())
                .map(p -> allElements.stream()
                        .filter(e -> e.getId().equals(p.getBoardElementId()))
                        .findFirst()
                        .orElse(null)
                )
                .filter(Objects::nonNull)
                .map(this::toBoardElementDto)
                .toList();

        return dto;
    }

    default BoardElementDto toBoardElementDto(BoardElement element) {

        if (element instanceof Player p) {
            PlayerDto dto = new PlayerDto();
            dto.id = p.getId();
            dto.type = "player";
            dto.name = p.getName();
            dto.heading = p.getHeading() != null ? p.getHeading().name() : null;
            dto.colour = p.getColour() != null ? p.getColour().name() : null;
            dto.userId = p.getUserId();
            dto.checkpointsPassed = p.getNextCheckpoint() - 1;
            return dto;
        }

        if (element instanceof Wall w) {
            WallDto dto = new WallDto();
            dto.id = w.getId();
            dto.type = "wall";
            dto.wallPosition = w.getWallPosition().name();
            return dto;
        }

        if (element instanceof ConveyorBelt belt) {
            ConveyorDto dto = new ConveyorDto();
            dto.id = belt.getId();
            dto.type = "conveyor";
            dto.direction = belt.getDirection().name();
            return dto;
        }

        if (element instanceof EnergyCube cube) {
            EnergyCubeDto dto = new EnergyCubeDto();
            dto.id = cube.getId();
            dto.type = "energy_cube";
            dto.taken = cube.isTaken();
            return dto;
        }

        if (element instanceof Gear g) {
            GearDto dto = new GearDto();
            dto.id = g.getId();
            dto.type = "gear";

            if (g.getAssignedPlayer() != null) {
                dto.player = (PlayerDto) toBoardElementDto(g.getAssignedPlayer());
            }

            return dto;
        }

        if (element instanceof Laser l) {
            LaserDto dto = new LaserDto();
            dto.id = l.getId();
            dto.type = "laser";
            dto.heading = l.getHeading() != null ? l.getHeading().name() : null;
            return dto;
        }

        if (element instanceof Checkpoint){
            CheckpointDto dto = new CheckpointDto();
            dto.id = element.getId();
            dto.type = "checkpoint";
            dto.number = ((Checkpoint) element).getNumber();
            return dto;
        }

        // default
        BoardElementDto dto = new BoardElementDto(){};
        dto.id = element.getId();
        dto.type = element.getType();
        return dto;
    }

    default UUID getLatestRoundId(Board board) {
        return board.getGame().getRounds() == null || board.getGame().getRounds().isEmpty()
                ? null
                : board.getGame().getRounds().stream()
                .max(Comparator.comparingInt(Round::getRoundNumber))
                .map(Round::getId)
                .orElse(null);
    }

    default Phase getLatestRoundPhase(Board board) {
        return board.getGame().getRounds() == null || board.getGame().getRounds().isEmpty()
                ? null
                : board.getGame().getRounds().stream()
                .max(Comparator.comparingInt(Round::getRoundNumber))
                .map(Round::getPhase)
                .orElse(null);
    }

    default Map<Colour, BoardPlayerRepresentationDto> toColourUsers(Board board) {
        if (board.getColourSlots() == null || board.getColourSlots().isEmpty()) {
            return Map.of();
        }

        Map<Colour, BoardPlayerRepresentationDto> result = new EnumMap<>(Colour.class);

        for (PlayerColourMapping slot : board.getColourSlots()) {
            if (slot.getColour() == null || slot.getPlayer() == null)
                continue;

            UUID playerId = slot.getPlayer().getId();
            User user = slot.getPlayer().getUser();

            result.put(
                    slot.getColour(),
                    new BoardPlayerRepresentationDto(user, playerId)
            );
        }

        return result;
    }


}