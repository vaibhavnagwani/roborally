package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.util.UUID;

@Getter
@Setter
@Entity
public class Game {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID Id;
    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "board_id")   // Game table will have board_id FK
    private Board board;
    @ManyToOne
    private User owner;
    private int numberOfPlayers;

    public Game(User owner, String name, int width, int height, int numberOfPlayers){
        this.owner = owner;
        this.numberOfPlayers = numberOfPlayers;
        int randomNumberFromNrOfPlayers = (int) (Math.random() * numberOfPlayers);
        this.board = new Board(width, height, name);
        var player = new Player(board, String.valueOf(randomNumberFromNrOfPlayers), String.valueOf(randomNumberFromNrOfPlayers), owner);
        this.board.addPlayer(player);
    }
    public Game() {}

    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }
}
