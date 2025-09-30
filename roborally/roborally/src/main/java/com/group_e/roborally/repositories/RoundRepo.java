package com.group_e.roborally.repositories;

import com.group_e.roborally.model.Round;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface RoundRepo extends JpaRepository<Round, UUID> {
}
