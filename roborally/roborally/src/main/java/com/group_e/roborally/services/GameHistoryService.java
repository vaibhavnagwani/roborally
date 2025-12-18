package com.group_e.roborally.services;

import com.group_e.roborally.dtos.GameHistoryDto;
import com.group_e.roborally.dtos.responses.ErrorResponse;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
public class GameHistoryService {

    private final GameRepo gameRepo;
    private final RoundRepo roundRepo;

    public GameHistoryService(
            GameRepo gameRepo,
            RoundRepo roundRepo
    ) {
        this.gameRepo = gameRepo;
        this.roundRepo = roundRepo;
    }

    public GameHistoryDto getGameHistory(UUID gameId) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new EntityNotFoundException("Game not found"));

        int roundsPlayed = roundRepo.countByGame_Id(gameId);
        Instant currentRoundtime = roundRepo.findTopByGame_IdOrderByStartedAtDesc(gameId)
                .orElseThrow(() -> new EntityNotFoundException("Round start time not found"));
        Instant createTime = game.getCreateTime();
        long durationSeconds = Duration.between(createTime, currentRoundtime).getSeconds();

        return new GameHistoryDto(game.getId(), createTime, currentRoundtime, durationSeconds, roundsPlayed);
    }
}