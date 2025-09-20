package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
public class BoardElementPosition {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @ManyToOne
    private BoardElement boardElement;

    @ManyToOne
    private Space space;

    private int roundNo;

    private int time;

    @ManyToOne
    @JsonIgnore
    private Board board;

    public BoardElementPosition(BoardElement boardElement, Space space, int roundNo, int time, Board board) {
        this.boardElement = boardElement;
        this.space = space;
        this.roundNo = roundNo;
        this.time = time;
        this.board = board;
    }

    public BoardElementPosition() {}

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
        return time;
    }

    public void setTime(int time) {
        this.time = time;
    }
}
