package com.group_e.roborally.services;

import com.group_e.roborally.dtos.LoginRequest;
import com.group_e.roborally.dtos.RegisterUserRequest;
import com.group_e.roborally.dtos.responses.AuthResponse;
import com.group_e.roborally.model.User;
import com.group_e.roborally.repositories.UserRepo;
import com.group_e.roborally.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepo userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public AuthResponse registerUser(RegisterUserRequest request) throws UserRegistrationException {
        // Check if username already exists
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new UserRegistrationException("Username already exists", UserRegistrationException.ErrorType.USERNAME_TAKEN);
        }

        // Validate password strength (additional validation beyond DTO)
        if (!isPasswordValid(request.getPassword())) {
            throw new UserRegistrationException("Password does not meet requirements", UserRegistrationException.ErrorType.INVALID_PASSWORD);
        }

        // Hash the password
        String hashedPassword = hashPassword(request.getPassword());

        // Create new user
        User user = new User(request.getUsername(), hashedPassword, request.getNickname());
        user = userRepository.save(user);

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getUsername());

        return new AuthResponse(token, user);
    }

    public AuthResponse authenticateUser(LoginRequest request) throws AuthenticationException {
        // Find user by username
        Optional<User> userOptional = userRepository.findByUsername(request.getUsername());
        if (userOptional.isEmpty()) {
            throw new AuthenticationException("Invalid username or password");
        }

        User user = userOptional.get();

        // Verify password
        if (!verifyPassword(request.getPassword(), user.getPassword())) {
            throw new AuthenticationException("Invalid username or password");
        }

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getUsername());

        return new AuthResponse(token, user);
    }

    public boolean validateJwtToken(String token) {
        return jwtUtil.validateToken(token);
    }

    public User getUserFromToken(String token) throws AuthenticationException {
        try {
            String username = jwtUtil.getUsernameFromToken(token);
            Optional<User> userOptional = userRepository.findByUsername(username);
            if (userOptional.isEmpty()) {
                throw new AuthenticationException("User not found");
            }
            return userOptional.get();
        } catch (RuntimeException e) {
            throw new AuthenticationException("Invalid token", e);
        }
    }

    private String hashPassword(String password) {
        return passwordEncoder.encode(password);
    }

    private boolean verifyPassword(String password, String hash) {
        return passwordEncoder.matches(password, hash);
    }

    private boolean isPasswordValid(String password) {
        // Additional password validation beyond DTO constraints
        if (password == null || password.length() < 8) {
            return false;
        }
        
        boolean hasUpper = password.chars().anyMatch(Character::isUpperCase);
        boolean hasLower = password.chars().anyMatch(Character::isLowerCase);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        
        return hasUpper && hasLower && hasDigit;
    }

    // Custom exception classes
    public static class UserRegistrationException extends Exception {
        public enum ErrorType {
            USERNAME_TAKEN,
            INVALID_PASSWORD,
            INVALID_USERNAME,
            INVALID_NICKNAME,
            SERVER_ERROR
        }

        private final ErrorType errorType;

        public UserRegistrationException(String message, ErrorType errorType) {
            super(message);
            this.errorType = errorType;
        }

        public UserRegistrationException(String message, ErrorType errorType, Throwable cause) {
            super(message, cause);
            this.errorType = errorType;
        }

        public ErrorType getErrorType() {
            return errorType;
        }
    }

    public static class AuthenticationException extends Exception {
        public AuthenticationException(String message) {
            super(message);
        }

        public AuthenticationException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}