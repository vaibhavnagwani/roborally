package com.group_e.roborally.repositories;

import com.group_e.roborally.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepo extends JpaRepository<User, UUID> {
    Optional<User> findByNickName(String Nickname);
    boolean existsByNickName(String Nickname);
}
