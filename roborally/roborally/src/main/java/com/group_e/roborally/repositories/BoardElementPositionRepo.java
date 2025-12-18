package com.group_e.roborally.repositories;

import com.group_e.roborally.model.BoardElementPosition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */
@Repository
public interface BoardElementPositionRepo extends JpaRepository<BoardElementPosition, Long> {

    Optional<BoardElementPosition> findFirstByBoardElement_IdOrderByIdDesc(UUID boardElementId);

    Optional<BoardElementPosition> findFirstByBoardElement_IdAndRoundNoOrderByIdDesc(UUID boardElementId, int roundNo);


    @Query("SELECT bep FROM BoardElementPosition bep " +
            "WHERE bep.board.Id = :boardId " +
            "AND bep.boardElement.type = :type " +
            "ORDER BY bep.id DESC")
    Optional<BoardElementPosition> findFirstByBoard_IdAndBoardElement_Type(
            @Param("boardId") UUID boardId,
            @Param("type") String type
    );

    @Query("SELECT bep FROM BoardElementPosition bep " +
            "WHERE bep.board.Id = :boardId " +
            "AND bep.boardElement.type = :type")
    List<BoardElementPosition> findAllByBoard_IdAndBoardElement_Type(
            @Param("boardId") UUID boardId,
            @Param("type") String type
    );

    @Query("""
    SELECT bep
    FROM BoardElementPosition bep
    JOIN Gear g ON g = bep.boardElement
    WHERE bep.board.Id = :boardId
      AND g.playerId = :playerId
""")
    Optional<BoardElementPosition> findGearPositionForPlayer(
            @Param("boardId") UUID boardId,
            @Param("playerId") UUID playerId
    );

}
