package com.group_e.roborally.controllers;

import com.group_e.roborally.dtos.ProfileUpdateRequest;
import com.group_e.roborally.dtos.responses.ProfileResponse;
import com.group_e.roborally.dtos.responses.ErrorResponse;
import com.group_e.roborally.dtos.responses.ProfileUpdateResponse;
import com.group_e.roborally.model.User;
import com.group_e.roborally.security.JwtUtil;
import com.group_e.roborally.services.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping("")
    public ResponseEntity<?> getProfile(HttpServletRequest request) {

        // -- Check the user's request token
        String token = jwtUtil.extractTokenFromRequest(request);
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

        try {
            return ResponseEntity.ok(new ProfileResponse(user.getId(), user.getUsername(), user.getNickName()));
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    @PutMapping("")
    public ResponseEntity<?> updateProfile(
                   @Valid  @RequestBody  ProfileUpdateRequest request,
                   BindingResult bindingResult,
                   HttpServletRequest httpServletRequest) {

        // -- Check the user's request token'
        String token = jwtUtil.extractTokenFromRequest(httpServletRequest);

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

        // -- Check the new password or nickname
        if (bindingResult.hasErrors()) {
            String field = bindingResult.getFieldError().getField();
            String message = bindingResult.getFieldError().getDefaultMessage();
            String code = switch (field) {
                case "displayName" -> "INVALID_DISPLAY_NAME";
                case "newPassword" -> "WEAK_PASSWORD";
                default -> "INVALID_INPUT";
            };
            return ResponseEntity.status(400).body(new ErrorResponse(message, field, code));
        }

        try {
            // -- Nothing Requested
            if (!request.isDisplayNameUpdateRequested() && !request.isPasswordChangeRequested()) {
                throw new Exception("No changes requested"); // -- Throw an exception if no changes are requested
            }

            // -- Passowrd Change Requested
            if (request.isPasswordChangeRequested()) {
                if (request.getCurrentPassword() == null || request.getCurrentPassword().isBlank()) {
                    return ResponseEntity.status(400).body(new ErrorResponse("Current password is required when changing password", "currentPassword", "CURRENT_PASSWORD_REQUIRED"));
                }
                if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                    return ResponseEntity.status(403).body(new ErrorResponse("Current password is incorrect", "currentPassword", "INCORRECT_PASSWORD"));
                }
                user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            }

            // -- Display Name Change Requested
            if (request.isDisplayNameUpdateRequested()) {
                user.setNickname(request.getDisplayName());
            }

            // -- Persist the changes
            userService.saveUser(user);
            return ResponseEntity.ok().body(new ProfileUpdateResponse(user, "Profile updated successfully"));

        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
}
