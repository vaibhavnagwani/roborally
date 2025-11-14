package com.group_e.roborally.dtos.mappers;


import com.group_e.roborally.dtos.responses.RoundInfoResponse;
import com.group_e.roborally.model.PlayerMat;
import com.group_e.roborally.model.Round;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.Comparator;
import java.util.List;

@Mapper
public interface RoundMapper {


    RoundMapper INSTANCE = Mappers.getMapper(RoundMapper.class);

    @Mapping(source = "id", target = "roundId")
    @Mapping(source = "phase", target = "currentPhase")
    @Mapping(target = "players", expression = "java(mapPlayers(round))")
    @Mapping(target = "totalPlayers", expression = "java(round.getGame().getNumberOfPlayers())")
    @Mapping(target = "remainingPlayers", expression = "java(countActivePlayers(round))")

    RoundInfoResponse toRoundInfoResponse(Round round);

    default List<RoundInfoResponse.PlayerInfo> mapPlayers(Round round) {
        return round.getPlayerMats().stream()
                .map(pm -> new RoundInfoResponse.PlayerInfo(
                        pm.getPlayer().getId(),
                        pm.getPlayer().getName(),
                        0, // Priority - needs to be implemented in PlayerMat or calculated
                        pm.isSubmitted() // Using submitted status as active indicator
                ))
                .toList();
    }

    default int countActivePlayers(Round round) {
        return (int) round.getPlayerMats().stream()
                .filter(PlayerMat::isSubmitted)
                .count();
    }
}