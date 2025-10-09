package com.group_e.roborally.services;

import com.group_e.roborally.model.User;
import com.group_e.roborally.repositories.UserRepo;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    public User createUser(String nickname){
        var user = new User(nickname);
        return userRepo.save(user);
    }

    public User getUserById(UUID id){
        return userRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
    }

    public void removeUser(User user){
        User managed = userRepo.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

//        // Break the Player → User link
//        for (Player player : managed.getPlayers()) {
//            player.setUser(null);
//        }
//        managed.getPlayers().clear();

        userRepo.delete(managed);
    }

    @Autowired
    private PasswordEncoder passwordEncoder;

    public User registerUser(String username, String nickname, String rawPassword) {
        // Check if username already exists
        if (userRepo.existsByUsername(username)) {
            throw new IllegalArgumentException("Username already exists");
        }
        //check if username is right length
        if (username == null || username.length() < 3 || username.length() > 50) {
            throw new IllegalArgumentException("Username must be between 3 and 50 characters");
        }

        // Encode password
        String hashedPassword = passwordEncoder.encode(rawPassword);

        // Create user
        User user = new User(username, nickname, hashedPassword);

        return userRepo.save(user);
    }

    public User authenticateUser(String username, String password) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid username or password");
        }

        return user;
    }
}
