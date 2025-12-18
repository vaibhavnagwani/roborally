package com.group_e.roborally.model;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Entity
public class Movement {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private int Id;

    @ManyToOne
    @JoinColumn(name = "round_id") // Round table will have game_id FK
    private Round round;

    @Enumerated(EnumType.STRING)
    private Command command;

    @ManyToOne
    private BoardElementPosition from;

    @ManyToOne
    private BoardElementPosition to;

    private String playerName;

    // shows the order of this movement in the round.
    // Can be between 1 and 5
    private double orderInRound;

    private double actualOrdering;

    private Heading finalHeading;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public Movement(Round round, BoardElementPosition from, int orderInRound){
        this.round = round;
        this.from = from;
        this.orderInRound = orderInRound;
        this.createdAt = Instant.now();
    }

    public Movement() {
        this.createdAt = Instant.now();
    }

    public int getId() {
        return Id;
    }

    public void setId(int id) {
        Id = id;
    }

    public Round getRound() {
        return round;
    }

    public void setRound(Round round) {
        this.round = round;
    }

    public Command getCommand() {
        return command;
    }

    public void setCommand(Command command) {
        this.command = command;
    }

    public BoardElementPosition getFrom() {
        return from;
    }

    public void setFrom(BoardElementPosition from) {
        this.from = from;
    }

    public BoardElementPosition getTo() {
        return to;
    }

    public void setTo(BoardElementPosition to) {
        this.to = to;
    }

    public double getOrderInRound() {
        return orderInRound;
    }

    public void setOrderInRound(double orderInRound) {
        this.orderInRound = orderInRound;
    }

    public Heading getFinalHeading() { return finalHeading; }

    public void setFinalHeading(Heading headingAfter) { this.finalHeading = headingAfter; }

    public void setPlayerName(String playerName) { this.playerName = playerName; }

    public String getPlayerName() { return playerName; }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public double getActualOrdering() {
        return actualOrdering;
    }

    public void setActualOrdering(double actualOrdering) {
        this.actualOrdering = actualOrdering;
    }
}
