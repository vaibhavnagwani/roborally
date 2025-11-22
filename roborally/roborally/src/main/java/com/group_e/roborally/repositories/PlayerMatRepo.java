package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.PlayerMat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
@Repository
public interface PlayerMatRepo extends JpaRepository<PlayerMat, UUID> {

    Optional<PlayerMat> findByPlayer_IdAndRound_Id(UUID playerId, UUID roundId);
    List<PlayerMat> findAllByRound_Id(UUID roundId);
    Optional<PlayerMat> findFirstByPlayer_IdOrderByRound_StartedAtDesc(UUID playerId);

    List<PlayerMat> findByRound_Id(UUID roundId);

    void deleteByPlayerId(UUID playerId);

    @Query("SELECT r FROM PlayerMat p JOIN p.programRegisters r WHERE p.matId = :matId")
    List<Command> findRegistersByMatId(UUID matId);


}
