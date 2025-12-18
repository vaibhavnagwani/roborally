package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.util.UUID;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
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

    private double step;

    @ManyToOne
    @JsonIgnore
    @JsonBackReference
    private Board board;

    public BoardElementPosition(BoardElement boardElement, Space space, int roundNo, double step, Board board) {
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

    public double getTime() {
        return step;
    }

    public void setTime(int step) {
        this.step = step;
    }

    public double getStep() {
        return step;
    }

    public void setStep(double step) {
        this.step = step;
    }
}
