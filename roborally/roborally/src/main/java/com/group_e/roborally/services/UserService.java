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

    public User createUser(String nickName){
        var user = new User(nickName);
        try{
            userRepo.save(user);
            return user;
        }catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public User getUserById(UUID id){
        return userRepo.findById(id).get();
    }

    public void removeUser(User user){
        userRepo.delete(user);
    }
}
