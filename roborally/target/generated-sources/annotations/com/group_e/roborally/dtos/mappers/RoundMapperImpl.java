package com.group_e.roborally.dtos.mappers;

import com.group_e.roborally.dtos.responses.RoundInfoResponse;
import com.group_e.roborally.model.Phase;
import com.group_e.roborally.model.Round;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import javax.annotation.processing.Generated;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-11-08T15:47:37+0100",
    comments = "version: 1.5.5.Final, compiler: javac, environment: Java 21.0.8 (Microsoft)"
)
public class RoundMapperImpl implements RoundMapper {

    @Override
    public RoundInfoResponse toRoundInfoResponse(Round round) {
        if ( round == null ) {
            return null;
        }

        UUID roundId = null;
        Phase currentPhase = null;
        int roundNumber = 0;
        Instant startedAt = null;

        roundId = round.getId();
        currentPhase = round.getPhase();
        roundNumber = round.getRoundNumber();
        startedAt = round.getStartedAt();

        List<RoundInfoResponse.PlayerInfo> players = mapPlayers(round);
        int totalPlayers = round.getGame().getNumberOfPlayers();
        int remainingPlayers = countActivePlayers(round);
        boolean isActive = false;

        RoundInfoResponse roundInfoResponse = new RoundInfoResponse( roundId, roundNumber, currentPhase, isActive, startedAt, players, totalPlayers, remainingPlayers );

        return roundInfoResponse;
    }
}
