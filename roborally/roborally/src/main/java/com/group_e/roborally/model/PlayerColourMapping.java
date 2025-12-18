package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Entity
@Table(name = "player_colour_mapping")
public class PlayerColourMapping {
    @Id
    @GeneratedValue
    private Long id;

    @ManyToOne
    @JoinColumn(name = "board_id")
    @JsonBackReference
    private Board board;

    @Enumerated(EnumType.STRING)
    private Colour colour;

    @OneToOne
    @JoinColumn(name = "player_id")
    private Player player;

    public PlayerColourMapping(Board board, Colour colour, Player player) {
        this.board = board;
        this.colour = colour;
        this.player = player;
    }

    public PlayerColourMapping() {

    }

    public boolean isFree() {
        return this.player == null;
    }

    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public Colour getColour() {
        return colour;
    }

    public void setColour(Colour colour) {
        this.colour = colour;
    }

    public Player getPlayer() {
        return player;
    }

    public void setPlayer(Player player) {
        this.player = player;
    }
}

