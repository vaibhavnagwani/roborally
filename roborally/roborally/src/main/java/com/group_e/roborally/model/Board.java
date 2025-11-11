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
import com.group_e.roborally.services.BoardElementPositionService;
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

    public int checkpointNo = 0;

    @OneToOne(mappedBy = "board")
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

    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<PlayerColourMapping> colourSlots = new ArrayList<>();

    private BoardType boardType;

    public Board(int width, int height,  String boardName) {
        this.boardName = boardName;
        this.width = width;
        this.height = height;
        for (int x = 0; x < this.width; x++) {
            for(int y = 0; y < this.height; y++) {
                Space space = new Space(this, x, y);
                spaces.add(space);
            }
        }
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

    public void addElement(BoardElement element) {
        this.elements.add(element);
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


    public List<Space> getSpaces() {
        return spaces;
    }

    public void setSpaces(List<Space> spaces) {
        this.spaces = spaces;
    }

    public List<PlayerColourMapping> getColourSlots() {
        return colourSlots;
    }

    public void setColourSlots(List<PlayerColourMapping> colourSlots) {
        this.colourSlots = colourSlots;
    }

    public BoardType getBoardType() {
        return boardType;
    }

    public void setBoardType(BoardType boardType) {
        this.boardType = boardType;
    }

    public void addPosition(BoardElementPosition position) {
        this.positions.add(position);
    }

    public int getBoardCheckpointNo() { return checkpointNo; }

    public void setBoardCheckpointNo(int checkpointNo) {
        this.checkpointNo = checkpointNo;
    }
}
