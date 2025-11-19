package com.group_e.roborally.services;

import com.group_e.roborally.model.Lobby;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.User;
import com.group_e.roborally.repositories.LobbyRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class LobbyService {

    @Autowired
    private LobbyRepo lobbyRepo;
    @Autowired
    private PlayerRepo playerRepo;

    @Autowired
    private WSService wsService;

    public LobbyService(LobbyRepo lobbyRepo) {
        this.lobbyRepo = lobbyRepo;
    }

    public void createLobby(Lobby lobby) {
        lobbyRepo.save(lobby);
    }

    @Transactional
    public void joinLobby(Lobby lobby, Player player) {
        var getLobby = lobbyRepo.findById(lobby.getId()).orElseThrow(() -> new RuntimeException("Lobby not found"));
        getLobby.getPlayers().add(player);
        player.setLobby(getLobby);
        if (getLobby.getPlayers().size() > getLobby.getMaxPlayers()) {
            throw new RuntimeException("Lobby is full");
        }
        lobbyRepo.save(getLobby);
    }


    public void kickPlayerFromLobby(UUID lobbyId, UUID playerId) {
        var findLobby = lobbyRepo.findById(lobbyId).orElse(null);
        var findPlayer = playerRepo.findById(playerId).orElse(null);

        if(findLobby == null) {
            throw new RuntimeException("Lobby not found");
        }
        if (findPlayer == null) {
            throw new RuntimeException("Player not found");
        }
        findLobby.getPlayers().remove(findPlayer);  // Remove from lobby's player list
        findPlayer.setLobby(null);                   // Remove lobby reference from player
        // Save changes
        lobbyRepo.save(findLobby);
        playerRepo.save(findPlayer);
        wsService.playerKickedFromLobby(lobbyId, playerId);


    }



}
