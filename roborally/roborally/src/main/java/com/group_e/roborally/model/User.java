package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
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
    private String nickName;

//    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
//    private List<Player> players = new ArrayList<>();

    public User(String nickName){
        this.nickName = nickName;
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

//    public List<Player> getPlayers() {
//        return players;
//    }
//
//    public void setPlayers(List<Player> players) {
//        this.players = players;
//    }

    public UUID getId() {
        return Id;
    }

    public void setId(UUID id) {
        Id = id;
    }

    public String getNickName() {
        return nickName;
    }

    public void setNickName(String nickName) {
        this.nickName = nickName;
    }

    public void addGame(Game game){
        this.games.add(game);
    }
//    public void addPlayer(Player player){
//        this.players.add(player);
//    }
}
