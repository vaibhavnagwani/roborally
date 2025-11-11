package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementRepo;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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

    public void checkForEnergyCubes(Board board, Space space, BoardElement element, int stepNumber){
        if(space.getSpaceType() == SpaceType.ENERGY){
            var boardElement = getElementOnPosition(board, space.x, space.y);
            if(boardElement instanceof EnergyCube ){
                boolean isTaken = ((EnergyCube) boardElement).isTaken();
                if(!isTaken){
                    ((Player) element).addEnergyCube((EnergyCube) boardElement);
                    ((EnergyCube) boardElement).setTaken(true);
                    boardElementRepo.save(boardElement);
                    wsService.energyCubeCollected(board.getGame().getId(), boardElement.getId(), element.getId());
                }
            }
        }else{
            return;
        }
    }

    public void checkForCheckpoints(Board board, Space space, BoardElement element, Player player, int stepNumber){
        if(space.getSpaceType() == SpaceType.CHECKPOINT){
            var boardElement = getElementOnPosition(board, space.x, space.y);
            if(boardElement instanceof Checkpoint){
                boolean isReached = ((Checkpoint) boardElement).isReached();
                if(!isReached){
                    ((Player) element).addCheckpoint((Checkpoint) boardElement);
                    ((Checkpoint) boardElement).setReached(true);
                    boardElementRepo.save(boardElement);
                    boardRepo.save(board);
                    playerRepo.save(player);
                    board.setBoardCheckpointNo(board.getBoardCheckpointNo() - 1);
                    wsService.checkpointCollected(board.getGame().getId(), boardElement.getId(), element.getId());
                }
            }
        }else{
            return;
        }
    }

    public BoardElement getElementOnPosition(Board board, int spacex, int spacey){
        var boardElementPosition = board.getPositions().stream().filter(e -> e.getSpace().getX() == spacex && e.getSpace().getY() == spacey).findFirst();
        return boardElementPosition.get().getBoardElement();
    }
}
