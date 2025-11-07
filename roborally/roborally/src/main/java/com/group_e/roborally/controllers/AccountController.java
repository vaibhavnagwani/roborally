package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.responses.DeleteAccountResponse;
import com.group_e.roborally.dtos.responses.ErrorResponse;
import com.group_e.roborally.security.JwtUtil;
import com.group_e.roborally.model.User;
import com.group_e.roborally.services.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

@RestController
@RequestMapping("api/account")
public class AccountController {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @DeleteMapping("")
    public ResponseEntity<?> deleteProfile(
            HttpServletRequest request,
            @RequestHeader(value = "password") String password,
            @RequestHeader(value = "confirmation") String confirmation)
        {
        // -- Validate the password and confirmation headers
        if (password == null || password.isEmpty()) {
            return ResponseEntity.badRequest().body(
                    new ErrorResponse("Password header is required for account deletion", "password", "PASSWORD_REQUIRED"));
        }

        if (!"DELETE_MY_ACCOUNT".equals(confirmation)) {
            return ResponseEntity.badRequest().body(
                    new ErrorResponse("Confirmation header must be 'DELETE_MY_ACCOUNT'", "confirmation", "INVALID_CONFIRMATION"));
        }

        // -- Validate the JWT token and the password
        String token = extractTokenFromRequest(request);
        if (token == null || !jwtUtil.validateToken(token)) {
            return ResponseEntity.status(401).body(
                    new ErrorResponse("Authentication required", "UNAUTHORIZED"));
        }

        String username = jwtUtil.getUsernameFromToken(token);
        Optional<User> optUser = userService.getUserByUsername(username);
        if (optUser.isEmpty()) {
            return ResponseEntity.status(401).body(
                    new ErrorResponse("Authentication required", "UNAUTHORIZED"));
        }
        User user = optUser.get();

        String storedPassword = user.getPassword();
        if (!passwordEncoder.matches(password, storedPassword)) {
            return ResponseEntity.status(401).body(
                    new ErrorResponse("Password is incorrect", "password", "INCORRECT_PASSWORD"));
        }

        try {
            userService.removeUser(user);
            return ResponseEntity.ok(new DeleteAccountResponse("Account deleted successfully"));
        }
        catch(Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    /** CODE IS DUPLICATED, can a controller import another controller?
     * Extract JWT token from Authorization header,
     */
    private String extractTokenFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }
}


