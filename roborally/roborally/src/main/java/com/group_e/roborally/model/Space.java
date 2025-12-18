package com.group_e.roborally.model;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Getter
@Setter
@Entity
public class Space {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private int Id;

    @ManyToOne
    @JsonBackReference
    @JsonIgnore
    public Board board;

    @JsonIgnore
    @OneToMany(mappedBy = "space", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<BoardElementPosition> positions = new ArrayList<>();

    public int x;
    public int y;

    private SpaceType spaceType = SpaceType.PRIMARY;


    // XXX A3
//    private List<Heading> walls = new ArrayList<>();

    // XXX A3
//    private List<FieldAction> actions = new ArrayList<>();



    public Space(Board board, int x, int y) {
        this.board = board;
        this.x = x;
        this.y = y;
    }

    public Space() {}

    public int getId() {
        return Id;
    }

    public void setId(int id) {
        Id = id;
    }

    public List<BoardElementPosition> getPositions() {
        return positions;
    }



    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public int getX() {
        return x;
    }

    public void setX(int x) {
        this.x = x;
    }

    public int getY() {
        return y;
    }

    public void setY(int y) {
        this.y = y;
    }

    public void setPositions(List<BoardElementPosition> positions) {
        this.positions = positions;
    }

    public SpaceType getSpaceType() {
        return spaceType;
    }

    public void setSpaceType(SpaceType spaceType) {
        this.spaceType = spaceType;
    }
}
