package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Round;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface RoundRepo extends JpaRepository<Round, UUID> {
    Optional<Round> findByGame_IdAndActiveTrue(UUID gameId);
    Optional<Round> findTopByGame_IdOrderByRoundNumberDesc(UUID gameId);
}
