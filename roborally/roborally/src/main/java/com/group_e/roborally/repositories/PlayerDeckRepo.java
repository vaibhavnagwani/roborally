package com.group_e.roborally.repositories;

import com.group_e.roborally.model.PlayerDeck;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface PlayerDeckRepo extends JpaRepository<PlayerDeck, UUID> {
    Optional<PlayerDeck> findByPlayer_IdAndGame_Id(UUID playerId, UUID gameId);

    Optional<PlayerDeck> deleteByPlayer_IdAndGame_Id(UUID playerId, UUID gameId);
}
