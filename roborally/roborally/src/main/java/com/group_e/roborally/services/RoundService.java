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
import java.util.stream.Collectors;
import java.util.*;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 * @author Vaibhav Nagwani, @s242572@dtu.dk
 */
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

    public List<Round> getAllActiveProgrammingRounds() {
        return roundRepo.findByActiveTrueAndPhase(Phase.PROGRAMMING);
    }

    @Transactional
    public void submitSelectedCards(UUID gameId, UUID playerId, List<Command> selectedCards, List<Command> discardedCards) {

        try {
            playerService.AddPlayerDiscardedCards(playerId, gameId, discardedCards);
            playerService.AddPlayerDiscardedCards(playerId, gameId, selectedCards);
        } catch (Exception e) {
            throw new RuntimeException("Failed to discard cards: " + e.getMessage(), e);
        }

        Player player = playerService.getPlayerById(playerId);

        if (!player.getBoard().getGame().getId().equals(gameId)) {
            throw new RuntimeException("Player not part of this game");
        }

        Round activeRound = getActiveRound(gameId);
        if (activeRound == null) {
            throw new RuntimeException("No active round for this game");
        }

        // Set selected cards and mark as submitted
        PlayerMat playerMat = playerMatService.setSelectedCards(playerId, activeRound.getId(), selectedCards);

        if (!activeRound.getPlayerMats().contains(playerMat)) {
            addMatToRound(activeRound.getId(), playerMat);
        }

        var allPlayers = gameService.getAllPlayersInGame(gameId);

        // Notify via WebSocket that the player has finished programming
        wsService.playerFinishedProgramming(
                gameId,
                playerId,
                player.getUser().getNickName());

        long submittedCount = playerMatService.getAllMatsForRound(activeRound)
                .stream()
                .filter(PlayerMat::isSubmitted)
                .count();

        long remaining = allPlayers.size() - submittedCount;

        // Start timer as soon as at least one player has submitted
        if (submittedCount >= 1 && !activeRound.isTimerStarted()) {
            activeRound.setTimerStarted(true);
            activeRound.setProgrammingEndTime(Instant.now().plusSeconds(30));
            roundRepo.save(activeRound);

            wsService.timerStarted(gameId, activeRound.getId(), 30);
        }

        // When everyone has submitted, end programming and start activation
        if (remaining == 0) {
            activeRound.setProgrammingEndTime(null);
            activeRound.setTimerStarted(false);

            lockAllMats(activeRound.getId());
            startActivationPhase(gameId, allPlayers, activeRound);
        }
    }

    @Transactional
    public void forceProgrammingEnd(UUID roundId) {
        Round round = roundRepo.findById(roundId).orElseThrow();
        if (!round.isTimerStarted()) return;

        UUID gameId = round.getGame().getId();

        round.setTimerStarted(false);
        round.setProgrammingEndTime(null);

        List<PlayerMat> matsBefore = playerMatService.getAllMatsForRound(round);
        Set<UUID> alreadySubmitted = matsBefore.stream()
                .filter(PlayerMat::isSubmitted)
                .map(m -> m.getPlayer().getId())
                .collect(Collectors.toSet());

        autoFillAllUnfilledRegisters(round);

        for (Player player : gameService.getAllPlayersInGame(gameId)) {
            if (!alreadySubmitted.contains(player.getId())) {
                wsService.programmingAutoCompleted(
                        gameId,
                        round.getId(),
                        player.getId()
                );
            }
        }

        // lock and move on
        lockAllMats(round.getId());
        startActivationPhase(
                round.getGame().getId(),
                gameService.getAllPlayersInGame(round.getGame().getId()),
                round
        );
    }

    @Transactional
    public void autoFillAllUnfilledRegisters(Round round) {
        UUID gameId = round.getGame().getId();

        List<Player> allPlayers = gameService.getAllPlayersInGame(gameId);
        List<PlayerMat> allMats = playerMatService.getAllMatsForRound(round);

        Map<UUID, PlayerMat> matByPlayer = allMats.stream()
                .collect(Collectors.toMap(m -> m.getPlayer().getId(), m -> m));

        for (Player player : allPlayers) {
            PlayerMat mat = matByPlayer.get(player.getId());

            List<Command> existing =
                    mat != null
                            ? playerMatService.getSelectedCards(player.getId(), round.getId())
                            : List.of();

            if (existing.size() == 5) continue;

            int missing = 5 - existing.size();
            if (missing <= 0) continue;

            List<Command> dealt = playerMatService.getRandomCardsForAPlayer(player.getId(), gameId);
            if (dealt == null || dealt.isEmpty()) continue;

            Collections.shuffle(dealt);
            List<Command> filler = new ArrayList<>(dealt.subList(0, Math.min(missing, dealt.size())));

            List<Command> finalSelection = new ArrayList<>(existing);
            finalSelection.addAll(filler);

            playerService.AddPlayerDiscardedCards(player.getId(), gameId, dealt);

            PlayerMat updated =
                    playerMatService.setSelectedCards(player.getId(), round.getId(), finalSelection);

            if (!round.getPlayerMats().contains(updated)) {
                addMatToRound(round.getId(), updated);
            }
        }
    }

    public List<UUID> computePriorityOrder(List<Player> players, Board board) {

        Space antenna = boardElementPositionService.getPriorityAntennaSpace(board);
        double ax = antenna.getX();
        double ay = antenna.getY();
        return players.stream()
                .sorted((p1, p2) -> {
//                    BoardElementPosition pos1 = boardElementPositionService.getCurrentPositionForBoardElement(p1.getId());
//                    BoardElementPosition pos2 = boardElementPositionService.getCurrentPositionForBoardElement(p2.getId());

                    BoardElementPosition pos1 = boardElementPositionService.getBoardElementPositionForASpecificRound(p1.getId(), null);
                    BoardElementPosition pos2 = boardElementPositionService.getBoardElementPositionForASpecificRound(p2.getId(), null);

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

        // If the latest round is already inactive, there is nothing to do.
        if (!latestRound.isActive()) {
            return;
        }

        updatePhase(latestRound.getId(), Phase.ACTIVATION);
        wsService.roundPhaseChanged(gameId, latestRound.getId(), Phase.ACTIVATION.toString());

        List<Player> players = allplayersingame;

        if (allPlayerMats.size() != players.size()) {
            throw new RuntimeException("Player mats do not match");
        }

        Round previousRound = game.getRounds().size() > 1
                ? game.getRounds().get(game.getRounds().size() - 2)
                : null;
        int stepIndex = 0;
        int cardIndex = 0;

        Set<UUID> conveyorActivatedThisCard = new HashSet<>();


        while(cardIndex < 5) {

            List<BoardElementPosition> positionsThisStep = new ArrayList<>();
            List<UUID> ordered = computePriorityOrder(players, game.getBoard());
            for (UUID playerId : ordered) {
                PlayerMat mat = allPlayerMats.stream()
                        .filter(pm -> pm.getPlayer().getId().equals(playerId))
                        .findFirst().get();

                Player player = playerService.getPlayerById(playerId);


                BoardElementPosition previousPos =
                        positionsThisStep.stream()
                                .filter(p -> p.getBoardElementId().equals(playerId))
                                .reduce((first, second) -> second)   // get last element safely
                                .orElseGet(() ->
                                        boardElementPositionService
                                                .getBoardElementPositionForASpecificRound(
                                                        playerId,
                                                        latestRound.getId()
                                                )
                                );


                BoardElementPosition newPosition =
                        boardElementPositionService.executeCardForAPlayerInRound(mat, latestRound.getId(), cardIndex, game, previousPos);

                positionsThisStep.add(newPosition);
                System.out.println("Round " +latestRound.getRoundNumber() + ": Player " + player.getName() +  " moved to position " + newPosition.getSpace().x + "x" +newPosition.getSpace().y + " in step " + stepIndex + " for card index " + cardIndex);
            }
            boardElementPositionService.activateOccupiedConveyorBelts(positionsThisStep, conveyorActivatedThisCard, cardIndex+1, latestRound.getId());

            cardIndex++;

            conveyorActivatedThisCard.clear();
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
