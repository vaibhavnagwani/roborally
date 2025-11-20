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

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "player_id", referencedColumnName = "id")
    private Player player;

    @ManyToOne
    @JoinColumn(name = "round_id", nullable = false)
    private Round round;


    @ElementCollection(fetch = FetchType.EAGER)
//    @OneToMany(fetch = FetchType.EAGER)
    @CollectionTable(name = "player_mat_Register_commands", joinColumns = @JoinColumn(name = "player_mat_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "command")
    private List<Command> programRegisters = new ArrayList<>();


    private boolean submitted = false;       // this player has finalized their 5
    private boolean locked = false;          // becomes true when phase flips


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

    public boolean isSubmitted() {
        return submitted;
    }

    public void setSubmitted(boolean submitted) {
        this.submitted = submitted;
    }

    public boolean isLocked() {
        return locked;
    }

    public void setLocked(boolean locked) {
        this.locked = locked;
    }


}


