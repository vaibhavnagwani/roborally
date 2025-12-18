package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Entity
@Inheritance(strategy = InheritanceType.JOINED) // so Player extends BoardElement
public abstract class BoardElement {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JsonProperty("boardElementId")
    public UUID Id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "board_id", nullable = false)
    @JsonBackReference
    private Board board;

    private String type;

    public BoardElement() {}

    public UUID getId() {
        return Id;
    }

    public void setId(UUID id) {
        Id = id;
    }

    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
}
