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
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import jakarta.persistence.Id;
import lombok.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.util.*;
/**
 * This represents a RoboRally game board. Which gives access to
 * all the information of current state of the games. Note that
 * the terms board and game are used almost interchangeably.
 *
 * @author Ekkart Kindler, ekki@dtu.dk
 *
 */
@Getter
@Setter
@AllArgsConstructor
@Builder
@Entity
public class Board  {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    public UUID Id;
    public int width = 0;

    public int height = 0;

    public String boardName;

    @OneToOne(mappedBy = "board")
//    @JoinColumn(name = "game_id", nullable = false)
//    @JsonIgnore
    @JsonBackReference
    public Game game;

    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BoardElement> elements = new ArrayList<>();

    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<Space> spaces = new ArrayList<>();

    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<BoardElementPosition> positions = new ArrayList<>();

    @OneToOne
    @JsonManagedReference
    private Player current;

    private Phase phase = Phase.UPGRADE;

    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<PlayerColourMapping> colourSlots = new ArrayList<>();

    private int step = 0;

    private boolean stepMode;

    public Board(int width, int height,  String boardName) {
        this.boardName = boardName;
        this.width = width;
        this.height = height;
        for (int x = 0; x < width; x++) {
            for(int y = 0; y < height; y++) {
                Space space = new Space(this, x, y);
                spaces.add(space);
            }
        }
        this.stepMode = false;
    }

    public Board() {}

    public void initColourSlots(int playerCount) {
        Colour[] colours = Colour.values();
        for (int i = 0; i < playerCount; i++) {
            PlayerColourMapping slot = new PlayerColourMapping(this, colours[i], null);
            this.colourSlots.add(slot);
        }
    }

    public List<BoardElement> getElements() {
        return elements;
    }

    public void setElements(List<BoardElement> elements) {
        this.elements = elements;
    }

    public void assignPlayerToFreeSlot(Player player) {
        var freeSlot = colourSlots.stream()
                .filter(PlayerColourMapping::isFree)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("No free colour slots left!"));

        freeSlot.setPlayer(player);
        player.setBoard(this);
        player.setColour(freeSlot.getColour());
    }

    public void assignPLayerToColour(Player newPlayer, Colour colour) {
        var slot = colourSlots.stream()
                .filter(s -> s.getColour() == colour)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("No slot exists for colour: " + colour));

        if (!slot.isFree()) {
            throw new IllegalStateException("Colour " + colour + " is already taken!");
        }

        slot.setPlayer(newPlayer);
        newPlayer.setBoard(this);
        newPlayer.setColour(colour);
    }



//    public void addPlayer(Player player, Colour colour)  {
//
//        if (colour == null) {
//            List<Colour> freeColours = new ArrayList<>();
//            for (Map.Entry<Colour, Player> entry : playerAssignedColours.entrySet()) {
//                if (entry.getValue() == null) {
//                    freeColours.add(entry.getKey());
//                }
//            }
//
//            colour = freeColours.get((int)(Math.random() * freeColours.size()));
//        }
//
//        if(this.playerAssignedColours.containsKey(colour) && this.playerAssignedColours.get(colour) == null) {
//            this.playerAssignedColours.put(colour, player);
//            player.setBoard(this);
//            player.setColour(colour);
//        }
//    }
//
//    public void addColour(int colourNumber){
//        Colour[] colours = Colour.values();
//        if (colourNumber < 0 || colourNumber >= colours.length) {
//            throw new IllegalArgumentException("Invalid colour number: " + colourNumber);
//        }
//        this.playerAssignedColours.put(colours[colourNumber], null);
//    }
//
//    public List<Player> getAllPlayers() {
//        return this.playerAssignedColours.values().stream()
//                .filter(Objects::nonNull)
//                .toList();
//    }

    public UUID getId() {
        return Id;
    }

    public void setId(UUID id) {
        Id = id;
    }

    public List<BoardElementPosition> getPositions() {
        return positions;
    }

    public void setPositions(List<BoardElementPosition> positions) {
        this.positions = positions;
    }

    public int getWidth() {
        return width;
    }

    public void setWidth(int width) {
        this.width = width;
    }

    public int getHeight() {
        return height;
    }

    public void setHeight(int height) {
        this.height = height;
    }

    public String getBoardName() {
        return boardName;
    }

    public void setBoardName(String boardName) {
        this.boardName = boardName;
    }

    public Game getGame() {
        return game;
    }

    public void setGame(Game game) {
        this.game = game;
    }

//    public List<Player> getPlayers() {
//        return players;
//    }

//    public void setPlayers(List<Player> players) {
//        this.players = players;
//    }

    public Player getCurrent() {
        return current;
    }

    public void setCurrent(Player current) {
        this.current = current;
    }

    public Phase getPhase() {
        return phase;
    }

    public void setPhase(Phase phase) {
        this.phase = phase;
    }

    public int getStep() {
        return step;
    }

    public void setStep(int step) {
        this.step = step;
    }

    public boolean isStepMode() {
        return stepMode;
    }

    public void setStepMode(boolean stepMode) {
        this.stepMode = stepMode;
    }

    public List<Space> getSpaces() {
        return spaces;
    }

    public void setSpaces(List<Space> spaces) {
        this.spaces = spaces;
    }

    public List<PlayerColourMapping> getColourSlots() {
        return colourSlots;
    }


    //    public Map<Colour, Player> getPlayerAssignedColours() {
//        return playerAssignedColours;
//    }
//
//    public void setPlayerAssignedColours(Map<Colour, Player> playerAssignedColours) {
//        this.playerAssignedColours = playerAssignedColours;
//    }
//
//    public void removePlayer(Player p) {
//        this.playerAssignedColours.remove(p.getColour());
//        p.setBoard(null);
//    }
//
//    public int playerCount() { return this.playerAssignedColours.size(); }
}
