package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
public class BoardElementPosition {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @ManyToOne
    @JsonBackReference
    private BoardElement boardElement;

    @ManyToOne
    private Space space;

    private int roundNo;

    private int step;

    @ManyToOne
    @JsonIgnore
    @JsonBackReference
    private Board board;

    public BoardElementPosition(BoardElement boardElement, Space space, int roundNo, int step, Board board) {
        this.boardElement = boardElement;
        this.space = space;
        this.roundNo = roundNo;
        this.step = step;
        this.board = board;
    }

    public BoardElementPosition() {}

    @JsonProperty("boardElementId")
    public UUID getBoardElementId(){
        return boardElement != null ? boardElement.getId() : null;
    }

    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BoardElement getBoardElement() {
        return boardElement;
    }

    public void setBoardElement(BoardElement boardElement) {
        this.boardElement = boardElement;
    }

    public Space getSpace() {
        return space;
    }

    public void setSpace(Space space) {
        this.space = space;
    }

    public int getRoundNo() {
        return roundNo;
    }

    public void setRoundNo(int roundNo) {
        this.roundNo = roundNo;
    }

    public int getTime() {
        return step;
    }

    public void setTime(int step) {
        this.step = step;
    }

    public int getStep() {
        return step;
    }

    public void setStep(int step) {
        this.step = step;
    }
}
