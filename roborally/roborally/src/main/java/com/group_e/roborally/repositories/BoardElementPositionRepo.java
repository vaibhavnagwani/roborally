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
    Optional<BoardElementPosition> findFirstByBoardElement_IdOrderByIdDesc(UUID boardElementId);
}
