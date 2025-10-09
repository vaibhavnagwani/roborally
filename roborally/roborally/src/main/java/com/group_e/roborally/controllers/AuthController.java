package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.LoginRequest;
import com.group_e.roborally.dtos.RegisterUserRequest;
import com.group_e.roborally.dtos.responses.AuthResponse;
import com.group_e.roborally.model.User;
import com.group_e.roborally.security.JwtUtil;
import com.group_e.roborally.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> registerUser(@RequestBody RegisterUserRequest request) {
        try {
            // Create user
            User user = userService.registerUser(
                    request.getUsername(),
                    request.getNickname(),
                    request.getPassword()
            );

            // Temporarily disable JWT token generation for testing
            String token = "temporary-token-" + user.getUsername();

            // Build UserData for response (exclude password)
            AuthResponse.UserData userData = new AuthResponse.UserData(
                    user.getId().toString(),
                    user.getUsername(),
                    user.getNickName()
            );

            // Return AuthResponse
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new AuthResponse(token, userData));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginUser(@RequestBody LoginRequest request) {
        try {
            // Authenticate user
            User user = userService.authenticateUser(request.getUsername(), request.getPassword());

            // Temporarily disable JWT token generation for testing
            String token = "temporary-token-" + user.getUsername();

            // Build UserData for response (exclude password)
            AuthResponse.UserData userData = new AuthResponse.UserData(
                    user.getId().toString(),
                    user.getUsername(),
                    user.getNickName()
            );

            return ResponseEntity.ok(new AuthResponse(token, userData));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logoutUser() {
        // For JWT, logout is typically handled client-side by removing the token
        // In a more sophisticated setup, you might maintain a blacklist of tokens
        return ResponseEntity.ok(Map.of("message", "Logout successful"));
    }
}