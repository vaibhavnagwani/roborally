package com.group_e.roborally.services;

import com.group_e.roborally.model.Player;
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

    public User createUser(String nickName){
        var user = new User(nickName);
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

    // Register a new user with password
    public User registerUser(String nickName, String rawPassword) {
        if (userRepo.existsByNickName(nickName)) {
            throw new IllegalArgumentException("User already exists");
        }
        String encodedPassword = passwordEncoder.encode(rawPassword);
        User user = new User(nickName);
        user.setPassword(encodedPassword);
        user.setRole("ROLE_USER");
        return userRepo.save(user);
    }

    // Check login credentials
    public boolean checkCredentials(String nickName, String rawPassword) {
        var userOpt = userRepo.findByNickName(nickName);
        if (userOpt.isEmpty()) return false;
        User user = userOpt.get();
        return passwordEncoder.matches(rawPassword, user.getPassword());
    }

    // Load user for Spring Security
    public UserDetails loadUserByUsername(String nickName) throws UsernameNotFoundException {
        User user = userRepo.findByNickName(nickName)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return new org.springframework.security.core.userdetails.User(
                user.getNickName(),
                user.getPassword(),
                List.of(new SimpleGrantedAuthority(user.getRole()))
        );
    }
}
