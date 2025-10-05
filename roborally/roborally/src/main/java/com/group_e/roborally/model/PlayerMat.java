package com.group_e.roborally.model;

import jakarta.persistence.*;
import lombok.Getter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;


@Entity
public class PlayerMat {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID matId;

    @OneToOne
    @JoinColumn(name = "player_id", referencedColumnName = "id")
    private Player player;

    @OneToOne
    @JoinColumn(name = "round_id", nullable = true) // or set it before save
    private Round round;

    @ElementCollection
    @CollectionTable(name = "player_mat_commands",
            joinColumns = @JoinColumn(name = "player_mat_id"))
    @Enumerated(EnumType.STRING)
    private List<Command> programRegisters = new ArrayList<>();

    public PlayerMat() {}

    public PlayerMat(Player player) {
        this.player = player;
    }

    public UUID getMatId() {
        return matId;
    }

    public Player getPlayer() {
        return player;
    }
    public void setPlayer(Player player) {
        this.player = player;
    }

    public void setProgramRegisters(List<Command> programRegisters) {
        this.programRegisters = programRegisters;
    }

    public List<Command> getProgramRegisters() {
        return programRegisters;
    }

    public Round getRound() {
        return round;
    }

    public void setRound(Round round) {
        this.round = round;
    }


}


