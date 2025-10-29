package com.group_e.roborally.services;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class PlayerService {

    @Autowired
    PlayerRepo playerRepo;
    @Autowired
    GameRepo gameRepo;

    public Player createPlayer(Player player) {
        return playerRepo.save(player);
    }




    public List<Player> getAllPlayersInGame(Board board) {
        var players = playerRepo.findByBoard_Id(board.getId());
        return players;
    }

    public Player getPlayerById(UUID playerId) {
        return playerRepo.findById(playerId).orElseThrow(() -> new IllegalArgumentException("Player not found"));
    }
}
