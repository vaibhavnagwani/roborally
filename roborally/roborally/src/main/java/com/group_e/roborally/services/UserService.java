package com.group_e.roborally.services;

import com.group_e.roborally.model.User;
import com.group_e.roborally.repositories.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    public UUID createUser(){
        var user = new User();
        try{
            userRepo.save(user);
            return user.getId();
        }catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public User getUserById(UUID id){
        return userRepo.findById(id).get();
    }
}
