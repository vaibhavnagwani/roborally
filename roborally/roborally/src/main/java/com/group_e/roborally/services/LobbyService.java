package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementRepo;
import com.group_e.roborally.repositories.LobbyRepo;
import com.group_e.roborally.repositories.PlayerDeckRepo;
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

    @Autowired
    private BoardElementRepo boardElementRepo;
    @Autowired
    private PlayerDeckRepo playerDeckRepo;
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


    @Transactional
    public void kickPlayerFromLobby(UUID lobbyId, UUID playerId) {
        Lobby findLobby = lobbyRepo.findById(lobbyId)
                .orElseThrow(() -> new RuntimeException("Lobby not found"));
        Player findPlayer = playerRepo.findById(playerId)
                .orElseThrow(() -> new RuntimeException("Player not found"));

        Game game = findLobby.getGame();
        Board board = game.getBoard();

        // Step 1: Free the color slot (clear the player reference)
        board.getColourSlots().stream()
                .filter(slot -> slot.getPlayer() != null && slot.getPlayer().getId().equals(playerId))
                .findFirst()
                .ifPresent(slot -> {
                    slot.setPlayer(null);
                    findPlayer.setColourMapping(null);
                });

        // Step 2: Clear gear assignment
        board.getElements().stream()
                .filter(e -> e instanceof Gear)
                .map(e -> (Gear) e)
                .filter(g -> g.getAssignedPlayer() != null && g.getAssignedPlayer().getId().equals(playerId))
                .findFirst()
                .ifPresent(gear -> {
                    gear.setAssignedPlayer(null);
                    gear.setPlayerId(null);
                    boardElementRepo.save(gear);
                });

        // Step 3: Remove BoardElementPositions for this player
        board.getPositions().removeIf(pos ->
                pos.getBoardElement() != null && pos.getBoardElement().getId().equals(playerId));

        // Step 4: Delete player deck
        playerDeckRepo.findByPlayer_IdAndGame_Id(playerId, game.getId())
                .ifPresent(playerDeckRepo::delete);

        // Step 5: Remove player from board elements list
        board.getElements().removeIf(e -> e.getId().equals(playerId));

        // Step 6: Remove from lobby
        findLobby.getPlayers().remove(findPlayer);
        findPlayer.setLobby(null);
        findPlayer.setBoard(null);

        // Step 7: Save lobby first, then delete player
        lobbyRepo.save(findLobby);
        playerRepo.delete(findPlayer);

        // Notify via WebSocket
        wsService.playerKickedFromLobby(lobbyId, playerId);
    }



}
