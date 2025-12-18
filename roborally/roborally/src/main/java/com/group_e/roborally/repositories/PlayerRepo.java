package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.PlayerMat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Repository
public interface PlayerRepo extends JpaRepository<Player, UUID> {
    List<Player> findByBoard_Id(UUID boardId);

}
