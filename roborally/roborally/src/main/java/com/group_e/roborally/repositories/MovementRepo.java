package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Movement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Repository
public interface MovementRepo extends JpaRepository<Movement, UUID> {
}
