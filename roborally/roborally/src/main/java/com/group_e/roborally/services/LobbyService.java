package com.group_e.roborally.services;

import com.group_e.roborally.model.Lobby;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.User;
import com.group_e.roborally.repositories.LobbyRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class LobbyService {

    @Autowired
    private LobbyRepo lobbyRepo;
    @Autowired
    private PlayerRepo playerRepo;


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


    public void kickPlayerFromLobby(Lobby lobby, Player player) {
        var findLobby = lobbyRepo.findById(lobby.getId()).orElse(null);
        var findPlayer = playerRepo.findById(player.getId()).orElse(null);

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


    }



}
