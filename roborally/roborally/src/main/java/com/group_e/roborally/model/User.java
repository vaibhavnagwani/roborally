package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users") // avoid reserved keyword
public class User {

    @Id
    @GeneratedValue
    @JdbcTypeCode(SqlTypes.UUID) // for Hibernate 6
    private UUID Id;

    @OneToMany(fetch = FetchType.EAGER, mappedBy = "owner", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonBackReference
    private List<Game> games;

    @Column(nullable = false, unique = false, length = 60)
    @Size(min = 2, max = 60)
    private String nickname;

    @Column(nullable = false)
    @Size(min = 8, max = 128) //add password validation at dto level
    private String password;

    @Column(nullable = false, unique = true, length = 50)
    @Size(min = 3, max = 50)
    @Pattern(regexp = "^[a-zA-Z0-9_]+$")
    private String username;

    public User(String nickName) {
        this.nickname = nickName;
        this.games = new ArrayList<>();
    }

    public User(String username, String nickname, String password){
        this.username = username;
        this.nickname = nickname;
        this.password = password;
        this.games = new ArrayList<>();
    };

    public User(){
        this.games = new ArrayList<>();
    };

    public List<Game> getGames() {
        return games;
    }

    public void setGames(List<Game> games) {
        this.games = games;
    }

    public UUID getId() {
        return Id;
    }

    public void setId(UUID id) {
        Id = id;
    }

    public String getNickname() {
        return nickname;
    }

    public void setNickname(String nickname) {
        this.nickname = nickname;
    }

    public void addGame(Game game){
        this.games.add(game);
    }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
}
