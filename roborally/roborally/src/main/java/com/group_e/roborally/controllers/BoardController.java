package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.mappers.BoardMapper;
import com.group_e.roborally.dtos.responses.GetGameBoard;
import com.group_e.roborally.model.Board;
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

//    @GetMapping("/player_position")
//    public List<BoardElementPosition> getAllPlayersOnTheBoard(@RequestHeader UUID boardId) {
//        return boardService.getPlayerPositionsOnBoard(boardId);
//    }

    @GetMapping("/latest_player_position")
    public List<BoardElementPosition> getLatestPositionsForPlayers(@RequestHeader UUID boardId) {
//        return boardService.getPlayerPositionsOnBoard(boardId);
        return boardService.getLatestPositionsForPlayers(boardId);
    }


    @GetMapping("/game_board")
    public GetGameBoard getGameBoard(@RequestHeader("gameId") UUID gameId) {
        var board =  boardService.getBoardForGame(gameId);
        var dto = BoardMapper.INSTANCE.gameBoardToGetGameBoard(board);
        return dto;
    }
}
