package com.group_e.roborally.services;

import com.group_e.roborally.model.Lobby;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.User;
import com.group_e.roborally.repositories.LobbyRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class LobbyService {

    @Autowired
    private LobbyRepo lobbyRepo;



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
        if (getLobby.getPlayers().size() >= getLobby.getMaxPlayers()) {
            throw new RuntimeException("Lobby is full");
        }

        lobbyRepo.save(getLobby);

    }



}
