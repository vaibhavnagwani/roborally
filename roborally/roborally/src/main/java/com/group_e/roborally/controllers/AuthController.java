package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.RegisterUserRequest;
import com.group_e.roborally.model.User;
import com.group_e.roborally.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
    public User registerUser(@RequestBody RegisterUserRequest request) {
        return userService.registerUser(
                request.getUsername(),
                request.getNickname(),
                request.getPassword()
        );
    }
}