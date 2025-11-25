package com.group_e.roborally.model;/*
 *  This file is part of the initial project provided for the
 *  course "Project in Software Development (02362)" held at
 *  DTU Compute at the Technical University of Denmark.
 *
 *  Copyright (C) 2019, 2020: Ekkart Kindler, ekki@dtu.dk
 *
 *  This software is free software; you can redistribute it and/or modify
 *  it under the terms of the GNU General Public License as published by
 *  the Free Software Foundation; version 2 of the License.
 *
 *  This project is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU General Public License for more details.
 *
 *  You should have received a copy of the GNU General Public License
 *  along with this project; if not, write to the Free Software
 *  Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 *
 */

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

/**
 * ...
 *
 * @author Ekkart Kindler, ekki@dtu.dk
 *
 */
@Entity
@Getter
@Setter
public class Player extends BoardElement { // aka the robot

    private String name;

    @ManyToOne(optional = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = true)
    @JsonIgnore
    private User user;

    @JsonIgnore
    @OneToMany(mappedBy = "player", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<PlayerMat> mats = new ArrayList<>();

    @OneToOne(mappedBy = "player", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private PlayerColourMapping colourMapping;

    @OneToMany(mappedBy = "player", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PlayerDeck> playerDecks = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lobby_id")
    @JsonIgnore
    private Lobby lobby;


    private Colour colour;

    private Heading heading;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<EnergyCube> energyCubes = new ArrayList<>();

    private int nextCheckpoint = 1;

    public Player(String name, User user) {
        super();
        this.name = name;
        this.user = user;
        this.setType("player");

        var headingPossibilities = Heading.values();
        this.heading = headingPossibilities[ThreadLocalRandom.current().nextInt(headingPossibilities.length)];
    }
    public Player() {}

    // Custom JSON field
    @JsonProperty("userId")
    public UUID getUserId() {
        return user != null ? user.getId() : null;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Colour getColour() {
        return colour;
    }

    public void setColour(Colour colour) {
        this.colour = colour;
    }

    public Heading getHeading() {
        return heading;
    }

    public void setHeading(Heading heading) {
        this.heading = heading;
    }

    public void addEnergyCube(EnergyCube energyCube) {
        this.energyCubes.add(energyCube);
    }

    public List<EnergyCube> getEnergyCubes() {
        return energyCubes;
    }

    public void setEnergyCubes(List<EnergyCube> energyCubes) {
        this.energyCubes = energyCubes;
    }

    public Lobby getLobby() {
        return lobby;
    }

    public void setLobby(Lobby lobby) {
        this.lobby = lobby;
    }

    public List<PlayerMat> getMats() {
        return mats;
    }

    public void setMats(List<PlayerMat> mats) {
        this.mats = mats;
    }

    public PlayerColourMapping getColourMapping() {
        return colourMapping;
    }

    public void setColourMapping(PlayerColourMapping colourMapping) {
        this.colourMapping = colourMapping;
    }

    public List<PlayerDeck> getPlayerDecks() {
        return playerDecks;
    }

    public void setPlayerDecks(List<PlayerDeck> playerDecks) {
        this.playerDecks = playerDecks;
    }

    public int getNextCheckpoint() {
        return nextCheckpoint;
    }

    public void setNextCheckpoint(int nextCheckpoint) {
        this.nextCheckpoint = nextCheckpoint;
    }
}
