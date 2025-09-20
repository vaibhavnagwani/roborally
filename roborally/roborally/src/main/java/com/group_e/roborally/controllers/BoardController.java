package com.group_e.roborally.controllers;

import com.group_e.roborally.model.BoardElementPosition;
import com.group_e.roborally.services.BoardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("api/board")
public class BoardController {

    @Autowired
    private BoardService boardService;

    @GetMapping("/player_position")
    public List<BoardElementPosition> getAllPlayersOnTheBoard(@RequestHeader UUID boardId) {
        return boardService.getPlayerPositionsOnBoard(boardId);
    }
}
