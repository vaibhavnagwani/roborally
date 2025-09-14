package com.group_e.roborally.model;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;

public class BoardTest {

    private static Board board;

    @BeforeAll
    public static void initializeTest(){
        board = new Board(10, 10, "Test");
    }

    @Test
    public void assertBoardHasAnOwner(){
    }
}
