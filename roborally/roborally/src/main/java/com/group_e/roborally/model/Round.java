package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Getter
@Setter
@Entity
public class Round {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "game_id")
    @JsonBackReference
    private Game game;
    private Phase phase = Phase.PROGRAMMING;
    private int roundNumber;
    private Instant startedAt;
    private boolean active = false;
    private Instant programmingEndTime;
    private boolean timerStarted;

    @OneToMany(mappedBy = "round", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<Movement> movements = new ArrayList<>();

    @OneToMany(mappedBy = "round", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<PlayerMat> playerMats = new ArrayList<>();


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

    public void setGame(Game game) {
        this.game = game;
    }

    public void setRoundNumber(int roundNumber) {
        this.roundNumber = roundNumber;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(Instant startedAt) {
        this.startedAt = startedAt;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public Phase getPhase() {
        return phase;
    }

    public void setPhase(Phase phase) {
        this.phase = phase;
    }

    public List<Movement> getMovements() {
        return movements;
    }

    public void setMovements(List<Movement> movements) {
        this.movements = movements;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public List<PlayerMat> getPlayerMats() {
        return playerMats;
    }

    public void setPlayerMats(List<PlayerMat> playerMats) {
        this.playerMats = playerMats;
    }

    public void addPlayerMat(PlayerMat playerMat) {
        this.playerMats.add(playerMat);
    }

    public Instant getProgrammingEndTime() {
        return programmingEndTime;
    }

    public void setProgrammingEndTime(Instant programmingEndTime) {
        this.programmingEndTime = programmingEndTime;
    }

    public boolean isTimerStarted() {
        return timerStarted;
    }

    public void setTimerStarted(boolean timerStarted) {
        this.timerStarted = timerStarted;
    }
}