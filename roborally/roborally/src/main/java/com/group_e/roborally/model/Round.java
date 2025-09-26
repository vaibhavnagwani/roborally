package com.group_e.roborally.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Entity
public class Round {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "game_id") // Round table will have game_id FK
    private Game game;

    private int roundNumber;
    private Instant startedAt;
    private boolean active = false;

    public Round() {}

    public Round(Game game, int roundNumber, Instant startedAt) {
        this.game = game;
        this.roundNumber = roundNumber;
        this.startedAt = startedAt;
    }

    public Game getGame() {
        return game;
    }

    public int getRoundNumber() {
        return roundNumber;
    }
}