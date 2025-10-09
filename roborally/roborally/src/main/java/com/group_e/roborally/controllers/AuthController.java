package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.RegisterUserRequest;
import com.group_e.roborally.dtos.responses.AuthResponse;
import com.group_e.roborally.model.User;
import com.group_e.roborally.security.JwtUtil;
import com.group_e.roborally.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public AuthResponse registerUser(@RequestBody RegisterUserRequest request) {
        // Create user
        User user = userService.registerUser(
                request.getUsername(),
                request.getNickname(),
                request.getPassword()
        );

        String token = jwtUtil.generateToken(user.getUsername());

        // Build UserData for response (exclude password)
        AuthResponse.UserData userData = new AuthResponse.UserData(
                user.getId().toString(),
                user.getUsername(),
                user.getNickName()
        );

        // Return AuthResponse
        return new AuthResponse(token, userData);
    }
}