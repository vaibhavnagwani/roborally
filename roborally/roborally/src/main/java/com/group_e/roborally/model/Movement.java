package com.group_e.roborally.model;

import jakarta.persistence.*;

import java.util.UUID;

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
    private int orderInRound;

    private Heading finalHeading;

    public Movement(Round round, BoardElementPosition from, int orderInRound){
        this.round = round;
        this.from = from;
        this.orderInRound = orderInRound;
    }

    public Movement() {}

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

    public int getOrderInRound() {
        return orderInRound;
    }

    public void setOrderInRound(int orderInRound) {
        this.orderInRound = orderInRound;
    }

    public Heading getFinalHeading() { return finalHeading; }

    public void setFinalHeading(Heading headingAfter) { this.finalHeading = headingAfter; }

    public void setPlayerName(String playerName) { this.playerName = playerName; }

    public String getPlayerName() { return playerName; }
}
