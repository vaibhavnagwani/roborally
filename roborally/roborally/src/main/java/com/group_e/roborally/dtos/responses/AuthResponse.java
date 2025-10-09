package com.group_e.roborally.dtos.responses;

public class AuthResponse {

    private String token;
    private UserData user;

    public AuthResponse(String token, UserData user) {
        this.token = token;
        this.user = user;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UserData getUser() { return user; }
    public void setUser(UserData user) { this.user = user; }

    // Nested DTO to avoid exposing the password
    public static class UserData {
        private String id;
        private String username;
        private String nickName;

        public UserData(String id, String username, String nickName) {
            this.id = id;
            this.username = username;
            this.nickName = nickName;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getNickName() { return nickName; }
        public void setNickName(String nickName) { this.nickName = nickName; }
    }
}