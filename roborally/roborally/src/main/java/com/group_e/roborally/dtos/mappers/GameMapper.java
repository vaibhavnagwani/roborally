package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.CreateGameResponse;
import com.group_e.roborally.dtos.responses.StartGameResponse;
import com.group_e.roborally.model.Colour;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.PlayerColourMapping;
import com.group_e.roborally.model.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Mapper(uses = BoardMapper.class)
public interface GameMapper {
    GameMapper INSTANCE = Mappers.getMapper(GameMapper.class);
    @Mapping(source = "lobby.id", target = "lobbyId")
    @Mapping(target = "colourUsers", expression = "java(toColourPlayerMap(game.getBoard().getColourSlots()))")
    CreateGameResponse toResponse(Game game);

    default Map<Colour, User> toColourPlayerMap(List<PlayerColourMapping> slots) {
        if (slots == null || slots.isEmpty())
            return Map.of();

        Map<Colour, User> result = new EnumMap<>(Colour.class);

        for (PlayerColourMapping slot : slots) {
            if (slot.getColour() == null)
                continue;

            User user = (slot.getPlayer() != null)
                    ? slot.getPlayer().getUser()
                    : null;

            result.put(slot.getColour(), user);
        }

        return result;
    }


    @Mapping(source = "id", target = "id")
    @Mapping(source = "owner.id", target = "ownerId")
    @Mapping(source = "board", target = "board")
    StartGameResponse toGameStartedResponse(Game game);
}