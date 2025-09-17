package com.group_e.roborally.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
//@Getter
//@Setter
@Table(name = "users") // avoid reserved keyword
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID Id;
    @OneToMany
    private List<Game> games;
    @Column(nullable = false, unique = true, length = 60)
    private String nickName;

    public User(String nickName){
        this.nickName = nickName;
        this.games = new ArrayList<>();
    };

    public User(){
        this.games = new ArrayList<>();
    };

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
}
