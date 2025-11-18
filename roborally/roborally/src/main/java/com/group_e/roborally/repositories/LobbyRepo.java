package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Lobby;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LobbyRepo extends JpaRepository<Lobby, UUID> {
}
