package com.group_e.roborally.dtos.responses;

import java.util.UUID;

public class ProfileResponse {
    private UUID userId;
    private String username;
    private String nickName;

    public ProfileResponse(UUID userId, String username, String nickName) {
        this.userId = userId;
        this.username = username;
        this.nickName = nickName;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public String getNickName() {
        return nickName;
    }
}
