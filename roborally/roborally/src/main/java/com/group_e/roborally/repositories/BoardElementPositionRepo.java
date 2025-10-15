package com.group_e.roborally.repositories;

import com.group_e.roborally.model.BoardElementPosition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface BoardElementPositionRepo extends JpaRepository<BoardElementPosition, Long> {

    Optional<BoardElementPosition> findFirstByBoardElement_IdAndRoundNoOrderByStepDesc(UUID boardElementId, int roundNo);

    Optional<BoardElementPosition> findFirstByBoardElement_IdOrderByIdDesc(UUID boardElementId);


    // Get initial (round 0) position
    @Query("""
        SELECT bep FROM BoardElementPosition bep
        WHERE bep.boardElement.Id = :boardElementId
        AND bep.roundNo = 0
        ORDER BY bep.step ASC
        """)
    BoardElementPosition findInitialPosition(@Param("boardElementId") UUID boardElementId);

    // Get latest position in any round before the given round (for first move in a new round)
    @Query("""
        SELECT bep FROM BoardElementPosition bep
        WHERE bep.boardElement.Id = :boardElementId
        AND bep.roundNo < :roundNo
        ORDER BY bep.roundNo DESC, bep.step DESC
        """)
    Optional<BoardElementPosition> findLastPositionBeforeRound(
            @Param("boardElementId") UUID boardElementId,
            @Param("roundNo") int roundNo
    );
}
