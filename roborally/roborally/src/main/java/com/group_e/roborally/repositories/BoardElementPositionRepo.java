package com.group_e.roborally.repositories;

import com.group_e.roborally.model.BoardElementPosition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BoardElementPositionRepo extends JpaRepository<BoardElementPosition, Long> {
}
