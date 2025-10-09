package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.LoginRequest;
import com.group_e.roborally.dtos.RegisterUserRequest;
import com.group_e.roborally.dtos.responses.AuthResponse;
import com.group_e.roborally.dtos.responses.ErrorResponse;
import com.group_e.roborally.model.User;
import com.group_e.roborally.security.JwtUtil;
import com.group_e.roborally.services.UserService;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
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
    public ResponseEntity<?> registerUser(@RequestBody RegisterUserRequest request) {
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
            //Error handling for invalid inputs
            String message = e.getMessage() != null ? e.getMessage() : "Invalid input";

            if (message.toLowerCase().contains("exists")) {
                ErrorResponse error = new ErrorResponse(
                        "Username already exists",
                        "username",
                        "USERNAME_TAKEN",
                        System.currentTimeMillis()
                );
                return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
            } else {
                ErrorResponse error = new ErrorResponse(
                        message,
                        "username",
                        "INVALID_USERNAME",
                        System.currentTimeMillis()
                );
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }

        } catch (Exception e) {
            ErrorResponse error = new ErrorResponse(
                    "Invalid server error",
                    "server",
                    "USERNAME_TAKEN",
                    System.currentTimeMillis()
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody LoginRequest request) {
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
            // Catch invalid username or password
            ErrorResponse error = new ErrorResponse(
                    "Invalid username or password",
                    "credentials",
                    "INVALID_CREDENTIALS",
                    System.currentTimeMillis()
            );
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        } catch (Exception e) {
            // Catch unexpected errors
            ErrorResponse error = new ErrorResponse(
                    "Internal Server Error",
                    "server",
                    "INTERNAL_ERROR",
                    System.currentTimeMillis()
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logoutUser() {
        // For JWT, logout is typically handled client-side by removing the token
        // In a more sophisticated setup, you might maintain a blacklist of tokens
        return ResponseEntity.ok(Map.of("message", "Logout successful"));
    }
}