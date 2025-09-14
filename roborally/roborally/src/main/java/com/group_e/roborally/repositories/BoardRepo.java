package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Board;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface BoardRepo extends JpaRepository<Board, UUID> {
}
