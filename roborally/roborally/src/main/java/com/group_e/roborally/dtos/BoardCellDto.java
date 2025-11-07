package com.group_e.roborally.dtos;

import com.group_e.roborally.model.BoardElement;
import com.group_e.roborally.model.BoardElementPosition;

public class BoardCellDto {
    public int x;
    public int y;
    public String spaceType;
    public BoardElement element;                // or a smaller DTO if you want
//    public BoardElementPosition position;
}
