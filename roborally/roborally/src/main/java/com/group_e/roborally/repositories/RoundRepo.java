package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Round;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoundRepo extends JpaRepository<Round, UUID> {
    Optional<Round> findByGame_IdAndActiveTrue(UUID gameId);
    Optional<Round> findTopByGame_IdOrderByRoundNumberDesc(UUID gameId);
    Optional<Round> findTopByGame_IdAndActiveTrueOrderByRoundNumberDesc(UUID gameId);
    void deleteByGame_Id(UUID id);

    UUID active(boolean active);

    int countByGame_Id(UUID gameId);
    Optional<Instant> findTopByGame_IdOrderByStartedAtDesc(UUID gameId);

}
