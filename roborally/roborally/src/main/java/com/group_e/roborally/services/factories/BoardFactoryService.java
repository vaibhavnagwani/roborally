package com.group_e.roborally.services.factories;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementRepo;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.services.BoardElementPositionService;
import com.group_e.roborally.services.BoardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class BoardFactoryService {

    @Autowired
    private BoardService boardService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;
    @Autowired
    private BoardElementRepo boardElementRepo;
    @Autowired
    private BoardRepo boardRepo;

    public Board createBoardOfType(Game game, BoardType boardType) {

        switch (boardType) {
            case BoardType.RISKY_CROSSING:
                return createRiskyCrossingBoard(game);
        }

        return null;
    }

//    private Board addElement(Board board, BoardElement element, int x, int y) {
//        element.setBoard(board);
//        board.addElement(element);
//        element = boardElementRepo.save(element);
//        return boardElementPositionService.setElementOnPosition(board, element, x, y);
//    }

    private void addElement(Board board, BoardElement element, int x, int y) {
        element.setBoard(board);

        board.addElement(element);

        Space space = boardElementPositionService.getSpaceByCoords(board, x, y);
        var bep = new BoardElementPosition(element, space, 0, 0, board);

        board.addPosition(bep);
    }


    public Board createRiskyCrossingBoard(Game game) {
        Board board = boardService.createBoardForTheGame(game, 13, 10);
        board.setBoardType(BoardType.RISKY_CROSSING);

        board = boardService.setSecondarySpaces(board, 0, 2, 0, 9);

        boardService.setEnergySpaceOnPosition(board, 7,2);
        boardService.setEnergySpaceOnPosition(board, 6,5);
        boardService.setEnergySpaceOnPosition(board, 9,4);

        addElement(board, new EnergyCube(), 7,2);
        addElement(board, new EnergyCube(), 6,5);
        addElement(board, new EnergyCube(), 9,4);

        // Gears
        addElement(board, new Gear(), 1, 1);
        addElement(board, new Gear(), 0, 3);
        addElement(board, new Gear(), 1, 4);
        addElement(board, new Gear(), 1, 5);
        addElement(board, new Gear(), 0, 6);
        addElement(board, new Gear(), 1, 8);

        // Checkpoints
        addElement(board, new Checkpoint(1), 8, 7);
        addElement(board, new Checkpoint(2), 11, 0);

        // Walls
        addElement(board, new Wall(WallPosition.NORTH), 1, 2);
        addElement(board, new Wall(WallPosition.EAST),  2, 4);
        addElement(board, new Wall(WallPosition.EAST),  2, 5);
        addElement(board, new Wall(WallPosition.SOUTH), 1, 7);

        // Conveyor belts
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.SOUTH_SOUTH),4, 0);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.SOUTH_SOUTH),4, 1);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.SOUTH_WEST),4, 2);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST_WEST),3, 2);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.EAST_EAST),3, 8);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.EAST_EAST),4, 8);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.EAST_SOUTH),5, 8);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.SOUTH_SOUTH),5, 9);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.NORTH_NORTH),11, 9);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.NORTH_NORTH),11, 8);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.NORTH_WEST),11, 7);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST_WEST),12, 7);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.NORTH_NORTH),10, 0);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST_NORTH),10, 1);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST_WEST),11, 1);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST_WEST),12, 1);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST),7, 1);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_WEST_TURN_SOUTH),6, 1);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.SOUTH),6, 2);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_EAST_TURN_NORTH),6, 3);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_WEST_TURN_SOUTH),5, 3);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_EAST_TURN_NORTH),5, 4);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_WEST_TURN_SOUTH),4, 4);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.SOUTH),4, 5);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_SOUTH_TURN_EAST),4, 6);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.EAST),5, 6);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.EAST),6, 6);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_NORTH_TURN_WEST),7, 6);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.SOUTH),7, 7);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_SOUTH_TURN_EAST),7, 8);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.EAST),8, 8);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_EAST_TURN_NORTH),9, 8);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.NORTH),9, 7);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_WEST_TURN_SOUTH),9, 6);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_EAST_TURN_NORTH),10, 6);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_WEST_TURN_SOUTH),10, 5);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_EAST_TURN_NORTH),11, 5);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.NORTH),11, 4);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_NORTH_TURN_EAST),11, 3);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST),10, 3);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST),9, 3);
        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_SOUTH_TURN_EAST),8, 3);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.NORTH),8, 2);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.GO_NORTH_TURN_WEST),8, 1);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST),2, 9);

        addElement(board, new ConveyorBelt(ConveyorBeltDirection.WEST),2, 0);

        addElement(board, new RebootToken(), 4,9);

        addElement(board, new PriorityAntenna(), 0, 4);

        board = boardRepo.save(board);

        return board;
    }

}
