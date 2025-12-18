package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementRepo;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.ArrayList;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Service
public class BoardElementService {
    @Autowired
    private BoardElementRepo boardElementRepo;
    @Autowired
    private WSService wsService;
    @Autowired
    private BoardRepo boardRepo;
    @Autowired
    private PlayerRepo playerRepo;
    @Autowired
    @Lazy
    private GameService gameService;

    @Transactional
    public void checkForEnergyCubes(Board board, Space space, BoardElement element, double stepNumber){
        if(space.getSpaceType() == SpaceType.ENERGY){
            var boardElement = getElementOnPosition(board, space.x, space.y);
            if(boardElement instanceof EnergyCube ){
                boolean isTaken = ((EnergyCube) boardElement).isTaken();
                if(!isTaken){
                    ((Player) element).addEnergyCube((EnergyCube) boardElement);
                    playerRepo.save((Player) element);
                    ((EnergyCube) boardElement).setTaken(true);
                    boardElementRepo.save(boardElement);
                    wsService.energyCubeCollected(board.getGame().getId(), boardElement.getId(), element.getId());
                }
            }
        }else{
            return;
        }
    }

    @Transactional
    public void checkForCheckpoints(Board board, Space space, BoardElement element, double stepNumber) {
        if (space.getSpaceType() == SpaceType.CHECKPOINT) {
            var boardElement = getElementOnPosition(board, space.x, space.y);
            if (boardElement instanceof Checkpoint ) {
                int cpNo = ((Checkpoint) boardElement).getCheckpointNumber();
                if (cpNo == ((Player) element).getNextCheckpoint()) {
                    ((Player) element).setNextCheckpoint(cpNo + 1);
                    playerRepo.save((Player) element);
//                    boardElementRepo.save(boardElement);
                    wsService.checkpointCollected(board.getGame().getId(), boardElement.getId(), element.getId());

                    int totalCheckpoints  = board.getElements().stream()
                            .filter(e -> e instanceof Checkpoint)
                            .toList()
                            .size();

                    if (((Player) element).getNextCheckpoint() > totalCheckpoints ) {
                        String winnerMessage = ((Player) element).getName() + " has collected all checkpoints and won the game!";
                        wsService.winnerSelected(board.getGame().getId(), winnerMessage);
                        gameService.endGame(board.getGame().getId(), board.getGame().getOwner().getId());
                    }
                }
            }
        }else {
            return;
        }
    }

    public Space getCheckpointSpace(Board board, Checkpoint checkpoint) {
        return board.getPositions().stream()
                .filter(p -> p.getBoardElement().getId().equals(checkpoint.getId()))
                .findFirst()
                .map(BoardElementPosition::getSpace)
                .orElseThrow();
    }

    public BoardElement getElementOnPosition(Board board, int spacex, int spacey){
        var boardElementPosition = board.getPositions().stream().filter(e -> e.getSpace().getX() == spacex && e.getSpace().getY() == spacey).findFirst();
        return boardElementPosition.get().getBoardElement();
    }

}
