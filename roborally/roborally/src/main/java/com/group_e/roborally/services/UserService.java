package com.group_e.roborally.services;

import com.group_e.roborally.model.User;
import com.group_e.roborally.repositories.UserRepo;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * Create a new user with username, password hash, and nickname
     * This method is used internally by the authentication system
     */
    public User createUser(String username, String passwordHash, String nickname) {
        var user = new User(username, passwordHash, nickname);
        return userRepo.save(user);
    }

    /**
     * Register a new user with raw password (will be hashed)
     * This is the main method for user registration
     */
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
        User user = new User(username, hashedPassword, nickname);

        return userRepo.save(user);
    }

    /**
     * Authenticate user with username and password
     */
    public User authenticateUser(String username, String password) {
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid username or password");
        }

        return user;
    }

    /**
     * Get user by ID
     */
    public User getUserById(UUID id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
    }

    /**
     * Get user by username
     */
    public Optional<User> getUserByUsername(String username) {
        return userRepo.findByUsername(username);
    }

    /**
     * Check if username exists
     */
    public boolean existsByUsername(String username) {
        return userRepo.existsByUsername(username);
    }

    /**
     * Remove user from the system
     */
    public void removeUser(User user) {
        User managed = userRepo.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        userRepo.delete(managed);
    }

    /**
     * Remove user by ID
     */
    public void removeUserById(UUID id) {
        User user = getUserById(id);
        userRepo.delete(user);
    }

    /**
     * Update user's data
     */
    public User saveUser(User user) {
        return userRepo.save(user);
    }
}
