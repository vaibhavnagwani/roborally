package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.BoardElementRepo;
import com.group_e.roborally.repositories.BoardRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.ArrayList;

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

    public void checkForCheckpoints(Board board, Space space, BoardElement element, int stepNumber) {
        if (space.getSpaceType() == SpaceType.CHECKPOINT) {
            var boardElement = getElementOnPosition(board, space.x, space.y);
            if (boardElement instanceof Checkpoint ) {
                boolean isReached = ((Checkpoint) boardElement).isReached();
                if (!isReached) {
                    ((Player) element).addCheckpoint((Checkpoint) boardElement);
                    ((Checkpoint) boardElement).setReached(true);
                    boardElementRepo.save(boardElement);
                    board.setBoardCheckpointNo(board.getBoardCheckpointNo() - 1);
                    wsService.checkpointCollected(board.getGame().getId(), boardElement.getId(), element.getId()
                    );

                    if (board.getBoardCheckpointNo() == 0) {
                        checkWinner(board, space, element, stepNumber);
                    }
                }
            }
        }else {
            return;
        }
    }

    public void checkWinner (Board board, Space space, BoardElement element, int stepNumber){
        boolean hasWinner = false;
        List<Player> players = gameService.getAllPlayersInGame(board.getGame().getId());

        if (board.getBoardCheckpointNo() == 0) {
            int mx_checkpoint = players.stream()
                    .mapToInt(Player::getCheckpointsCollectedCount)
                    .max()
                    .orElse(0);

            List<String> winnerMessages = players.stream()
                    .filter(p -> p.getCheckpointsCollectedCount() == mx_checkpoint)
                    .map(p -> p.getName() + " has won the game with " + p.getCheckpointsCollectedCount() + " checkpoints collected!")
                    .toList();

            wsService.winnerSelected(board.getGame().getId(), winnerMessages);
            if (!winnerMessages.isEmpty()) {
                hasWinner = true;
            }
        }

        if (hasWinner){
            gameService.endGame(board.getGame().getId(), board.getGame().getOwner().getId());
        }

        return;
    }

    public Space getCheckpointSpace(Board board, Checkpoint checkpoint) {
        return board.getPositions().stream()
                .filter(p -> p.getBoardElement().getId().equals(checkpoint.getId()))
                .findFirst()
                .map(BoardElementPosition::getSpace)
                .orElseThrow();
    }

    public void resetCheckpoints(Board board, Player player) {
        // Clear player's collected checkpoints
        player.getCheckpoints().clear();

        // Reset all checkpoints on the board
        for (BoardElement e : board.getElements()) {
            if (e instanceof Checkpoint cp) {
                cp.setReached(false);
            }
        }

        // Reset how many checkpoints remain
        long totalCheckpoints = board.getElements().stream()
                .filter(e -> e instanceof Checkpoint)
                .count();
        board.setBoardCheckpointNo((int) totalCheckpoints);
    }

    public BoardElement getElementOnPosition(Board board, int spacex, int spacey){
        var boardElementPosition = board.getPositions().stream().filter(e -> e.getSpace().getX() == spacex && e.getSpace().getY() == spacey).findFirst();
        return boardElementPosition.get().getBoardElement();
    }
}
