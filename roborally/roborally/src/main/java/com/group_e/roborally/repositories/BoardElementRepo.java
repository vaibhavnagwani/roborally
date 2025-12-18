package com.group_e.roborally.repositories;

import com.group_e.roborally.model.BoardElement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

/**
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */

@Repository
public interface BoardElementRepo extends JpaRepository<BoardElement, UUID> {
}
