package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.GameHistoryDto;
import com.group_e.roborally.services.GameHistoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/gamehistory")
public class GameHistoryController {

    private final GameHistoryService gameHistoryService;

    public GameHistoryController(GameHistoryService gameHistoryService) {
        this.gameHistoryService = gameHistoryService;
    }

    @GetMapping("/{gameId}")
    public ResponseEntity<GameHistoryDto> getGameHistory(
            @PathVariable UUID gameId
    ) {
        GameHistoryDto dto = gameHistoryService.getGameHistory(gameId);
        return ResponseEntity.ok(dto);
    }
}