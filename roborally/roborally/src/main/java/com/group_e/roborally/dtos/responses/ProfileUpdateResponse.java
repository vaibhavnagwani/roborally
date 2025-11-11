package com.group_e.roborally.dtos.responses;

import com.group_e.roborally.model.User;

public class ProfileUpdateResponse {
    private User user;
    private String message;

    public ProfileUpdateResponse(User user, String message) {
        this.user = user;
        this.message = message;
    }

    public User getUser() {
        return user;
    }

    public String getMessage() {
        return message;
    }
}
