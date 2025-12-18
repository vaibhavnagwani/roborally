package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Space;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Repository
public interface SpaceRepo extends JpaRepository<Space, Integer> {
    Optional<Space> findByBoard_IdAndXAndY(UUID boardId, int x, int y);
}
