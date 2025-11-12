package com.group_e.roborally.dtos;

import com.group_e.roborally.dtos.boardElementDtos.BoardElementDto;
import com.group_e.roborally.model.BoardElement;

public class BoardCellDto {
    public int x;
    public int y;
    public String spaceType;
    public BoardElementDto element;
}
