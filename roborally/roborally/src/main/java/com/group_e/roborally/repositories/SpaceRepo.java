package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Space;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SpaceRepo extends JpaRepository<Space, Integer> {
}
