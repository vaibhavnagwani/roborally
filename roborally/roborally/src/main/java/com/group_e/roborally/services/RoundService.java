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
import java.util.stream.Collectors;
import java.util.stream.Collectors;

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
                player.getUser().getNickName());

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

    public List<UUID> computePriorityOrder(List<Player> players, Board board) {

        Space antenna = boardElementPositionService.getPriorityAntennaSpace(board);
        double ax = antenna.getX();
        double ay = antenna.getY();
        return players.stream()
                .sorted((p1, p2) -> {
                    BoardElementPosition pos1 = boardElementPositionService.getCurrentPositionForBoardElement(p1.getId());
                    BoardElementPosition pos2 = boardElementPositionService.getCurrentPositionForBoardElement(p2.getId());

                    Space s1 = pos1.getSpace();
                    Space s2 = pos2.getSpace();

                    int d1 = (int) (Math.abs(s1.getX() - ax) + Math.abs(s1.getY() - ay));
                    int d2 = (int) (Math.abs(s2.getX() - ax) + Math.abs(s2.getY() - ay));

                    int distCompare = Integer.compare(d1, d2);
                    if (distCompare != 0) return distCompare;

                    //incase of a tie, using the official roborally rule to find out who comes first
                    double angle1 = Math.atan2(ay - s1.getY(), s1.getX() - ax);
                    double angle2 = Math.atan2(ay - s2.getY(), s2.getX() - ax);

                    return Double.compare(angle1, angle2);
                })
                .map(Player::getId).toList();

    }

    @Transactional
    public void startActivationPhase(UUID gameId, List<Player> allplayersingame, Round activeRound) {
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

        List<Player> players = allplayersingame;

        if (allPlayerMats.size() != players.size()){
            throw new RuntimeException("Player mats do not match");
        }

        Round previousRound = game.getRounds().size() > 1
                ? game.getRounds().get(game.getRounds().size() - 2)
                : null;

        int stepIndex = 0;
        int cardIndex = 0;

        Dictionary<Integer, Integer> steps = new Hashtable<>();

        while(cardIndex < 5) {

            steps.put(stepIndex, cardIndex);

            List<BoardElementPosition> positionsThisStep = new ArrayList<>();
            List<UUID> ordered = computePriorityOrder(players, game.getBoard());
            for (UUID playerId : ordered) {
                PlayerMat mat = allPlayerMats.stream()
                        .filter(pm -> pm.getPlayer().getId().equals(playerId))
                        .findFirst().get();

                Player player = playerService.getPlayerById(playerId);

                UUID roundIdToUse = latestRound.getId();

                // Use previous round’s position for first step of a new round
                if (cardIndex == 0 && previousRound != null) {
                    roundIdToUse = previousRound.getId();
                }

                BoardElementPosition previousPos =
                        boardElementPositionService.getBoardElementPositionForASpecificRound(playerId, latestRound.getId());

                BoardElementPosition newPosition =
                        boardElementPositionService.executeCardForAPlayerInRound(mat, latestRound.getId(), cardIndex, game, previousPos);

                positionsThisStep.add(newPosition);
                System.out.println("Round " +latestRound.getRoundNumber() + ": Player " + player.getName() +  " moved to position " + newPosition.getSpace().x + "x" +newPosition.getSpace().y + " in step " + stepIndex + " for card index " + cardIndex);
                positionsThisStep.add(newPosition);
                System.out.println("Round " +latestRound.getRoundNumber() + ": Player " + player.getName() +  " moved to position " + newPosition.getSpace().x + "x" +newPosition.getSpace().y + " in step " + stepIndex + " for card index " + cardIndex);
            }

            boolean anyPLayersMoved = boardElementPositionService.activateOccupiedConveyorBelts(cardIndex+1, latestRound.getId(), positionsThisStep);
            boolean anyPLayersMoved = boardElementPositionService.activateOccupiedConveyorBelts(cardIndex+1, latestRound.getId(), positionsThisStep);

            if(anyPLayersMoved){
                // if any players moved, it means some of them will have +1 move
                // we might want to create empty moves for the other players who have not moved at all
                // for everyone to have equal amount of moves
                stepIndex++;

                steps.put(stepIndex, cardIndex); // maps the conveyor step to the same cardIndex

                boardElementPositionService.createEmptyMovesForUnmovedPlayers(positionsThisStep, players, latestRound, cardIndex);
//                cardIndex++; // top avoid infinite loop
                continue;
            }
            stepIndex++;
            cardIndex++;
        }
        endRound(latestRound);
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

    public List<Round> getGameRounds(UUID gameId) {
        var gameRounds = roundRepo.findAll().stream().filter(round -> round.getGame().getId().equals(gameId)).toList();
        return gameRounds;
    }


}
