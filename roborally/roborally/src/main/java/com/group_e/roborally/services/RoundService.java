package com.group_e.roborally.services;

import com.group_e.roborally.dtos.responses.ActivationEvent;
import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.PlayerMatRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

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

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private WSService wsService;
    @Autowired
    private PlayerMatRepo playerMatRepo;
    @Autowired
    private ApplicationEventPublisher applicationEventPublisher;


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
    public void updatePhase(UUID roundId, Phase phase) {
        Round round = roundRepo.findById(roundId).orElseThrow();
        round.setPhase(phase);
    }

    @Transactional
    public void lockAllMats(UUID roundId) {
        Round round = roundRepo.findById(roundId).orElseThrow();
        round.getPlayerMats().forEach(m -> m.setLocked(true));
    }

    @Transactional
    public void addMatToRound(UUID roundId, PlayerMat mat) {
        Round round = roundRepo.findById(roundId).orElseThrow();
        round.addPlayerMat(mat);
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
        PlayerMat playerMat = playerMatService.setSelectedCards(playerId, activeRound.getId(), selectedCards);

        if(!activeRound.getPlayerMats().contains(playerMat)){
            addMatToRound(activeRound.getId(), playerMat);
        }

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
            lockAllMats(activeRound.getId());
            startActivationPhase(gameId, gameService.getAllPlayersInGame(gameId), activeRound);
        }

    }

    public Round getRoundById(UUID roundId) {
        return roundRepo.findById(roundId).get();
    }
    @Transactional
    public void endRound(Round round) {
        round = roundRepo.findById(round.getId()).orElseThrow();
        round.setActive(false);
        wsService.roundPhaseChanged(round.getGame().getId(), round.getId(), round.getPhase().toString());

    }

    @Transactional
    public void startActivationPhase(UUID gameId, List<Player> allPLayersInGame, Round activeRound) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));

        Round latestRound = roundRepo.findById(activeRound.getId()).orElseThrow();
        List<PlayerMat> allPlayerMats = playerMatRepo.findByRound_Id(latestRound.getId());

        if (latestRound == null)
            throw new RuntimeException("No rounds found for game: " + gameId);

        if (!latestRound.isActive())
            throw new RuntimeException("Latest round is not active");

        updatePhase(latestRound.getId(), Phase.ACTIVATION);
        wsService.roundPhaseChanged(gameId, latestRound.getId(), Phase.ACTIVATION.toString());

        List<Player> players = allPLayersInGame;

        if (allPlayerMats.size() != players.size()){
            throw new RuntimeException("Player mats do not match");
        }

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



                BoardElementPosition previousPos =
                        boardElementPositionService.getBoardElementPositionForASpecificRound(playerId, roundIdToUse);

                BoardElementPosition newPosition =
                        boardElementPositionService.executeCardForAPlayerInRound(mat, latestRound.getId(), cardNumber, game, previousPos);

                System.out.println(newPosition);
            }
        }
        endRound(latestRound);
    }

    public List<Round> getGameRounds(UUID gameId) {
        var gameRounds = roundRepo.findAll().stream().filter(round -> round.getGame().getId().equals(gameId)).toList();
        return gameRounds;
    }


}
