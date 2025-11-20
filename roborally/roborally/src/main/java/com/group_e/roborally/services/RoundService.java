package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
@Service
public class RoundService {

    @Autowired
    private PlayerMatService playerMatService;
    @Autowired
    private RoundRepo roundRepo;
    @Autowired
    private GameRepo gameRepo;
    @Autowired
    private PlayerService playerService;
    @Autowired
    private BoardElementPositionService boardElementPositionService;

    @Autowired
    private GameService gameService;


    @Autowired
    private WSService wsService;


    public Round createRound(UUID gameId) {
        var now = Instant.now();

        var game = gameRepo.findById(gameId).get();
        int numberOfExistentRounds = game.getRounds().size();

        int newRoundNumber = numberOfExistentRounds + 1;

        // the round is automatically created in the Programming phase
        Round round = new Round(game, newRoundNumber, now);
        round.setActive(true);

        var newRound = roundRepo.save(round);

        wsService.roundPhaseChanged(gameId, newRound.getId(), newRound.getPhase().toString());

        return round;
    }

    public void setRoundPhase(UUID gameId, UUID  roundId, Phase phase) {
        var round = roundRepo.findById(roundId).get();
        round.setPhase(phase);
        roundRepo.save(round);
        wsService.roundPhaseChanged(gameId, round.getId(), phase.toString());
    }





    public Round getActiveRound(UUID gameId) {
        return roundRepo.findTopByGame_IdAndActiveTrueOrderByRoundNumberDesc(gameId)
                .orElseThrow(() -> new IllegalStateException("No active round for game " + gameId));
    }


    @Transactional
    public void submitSelectedCards(UUID gameId, UUID playerId, List<Command> selectedCards, List<Command> discardedCards) {

        try {
            playerService.AddPlayerDiscardedCards(playerId, gameId,discardedCards);
            playerService.AddPlayerDiscardedCards(playerId, gameId,selectedCards);
        } catch (Exception e) {
            throw new RuntimeException("Failed to discard cards: " + e.getMessage(), e);
        }

        Player player = playerService.getPlayerById(playerId);

        if (!player.getBoard().getGame().getId().equals(gameId))
            throw new RuntimeException("Player not part of this game");

        Round activeRound = getActiveRound(gameId);
        if (activeRound == null)
            throw new RuntimeException("No active round for this game");

        // Set selected cards and mark as submitted
        PlayerMat playerMat = playerMatService.setSelectedCards(playerId, activeRound, selectedCards);

        var allPlayers = gameService.getAllPlayersInGame(gameId);
        var allMats = playerMatService.getAllMatsForRound(activeRound);

        // Notify via WebSocket that the player has finished programming
        wsService.playerFinishedProgramming(
                gameId,
                playerId,
                player.getUser().getUsername()
        );

        // when a player submits, there we create a playerMat and then set
        // the cards and submitted=true
        // allMats.size() == allPlayers.size(); we make sure each player has a mat
        boolean sameCount = allMats.size() == allPlayers.size();
        boolean everyoneSubmitted = allMats.stream().allMatch(PlayerMat::isSubmitted);

        if (sameCount && everyoneSubmitted) {
            setRoundPhase(gameId, activeRound.getId(), Phase.ACTIVATION);
            allMats.forEach(m -> m.setLocked(true));
            startActivationPhase(gameId, allPlayers);
        }

    }

    public Round getRoundById(UUID roundId) {
        return roundRepo.findById(roundId).get();
    }
    public void endRound(Round round) {
        round.setActive(false);
        roundRepo.save(round);
    }


    public void startActivationPhase(UUID gameId, List<Player> allPLayersInGame) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));

        Round latestRound = game.getRounds() == null || game.getRounds().isEmpty()
                ? null : game.getRounds().getLast();

        if (latestRound == null)
            throw new RuntimeException("No rounds found for game: " + gameId);

        if (!latestRound.isActive())
            throw new RuntimeException("Latest round is not active");

        latestRound.setPhase(Phase.ACTIVATION);

        List<Player> players = allPLayersInGame;
        List<PlayerMat> allPlayerMats = playerMatService.getPlayerMatsForRound(latestRound.getId());

        Round previousRound = game.getRounds().size() > 1
                ? game.getRounds().get(game.getRounds().size() - 2)
                : null;

        for (int cardNumber = 0; cardNumber < 5; cardNumber++) {
            for (Player player : players) {
                UUID playerId = player.getId();
                PlayerMat mat = allPlayerMats.stream()
                        .filter(pm -> pm.getPlayer().getId().equals(playerId))
                        .findFirst().get();

                UUID roundIdToUse = latestRound.getId();

                // Use previous round’s position for first step of a new round
                if (cardNumber == 0 && previousRound != null) {
                    roundIdToUse = previousRound.getId();
                }

                List<Command> registers = playerMatService.getRegistersForMat(mat.getMatId());
                var command = registers.get(cardNumber);

                BoardElementPosition previousPos =
                        boardElementPositionService.getBoardElementPositionForASpecificRound(playerId, roundIdToUse);

                BoardElementPosition newPosition =
                        boardElementPositionService.executeCardForAPlayerInRound(mat, latestRound.getId(), cardNumber, game, previousPos, command);

                System.out.println(newPosition);
            }
        }
        endRound(latestRound);
    }


}
