package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.PlayerDeckRepo;
import com.group_e.roborally.repositories.PlayerMatRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import com.group_e.roborally.repositories.RoundRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@Transactional
public class PlayerMatService {

    @Autowired
    private PlayerMatRepo playerMatRepo;

    @Autowired
    private PlayerRepo playerRepo;

    @Autowired
    private PlayerDeckRepo playerDeckRepo;

    @Autowired
    private PlayerService playerService;

    @Autowired
    private RoundRepo roundRepo;


    public ArrayList<Command> getRandomCardsForAPlayer(UUID playerId, UUID gameId) {
        // Get the active round for this game
        Round activeRound = roundRepo.findTopByGame_IdAndActiveTrueOrderByRoundNumberDesc(gameId)
                .orElseThrow(() -> new RuntimeException("No active round for game " + gameId));

        // Check if PlayerMat already exists with dealtCards for this player+round
        Optional<PlayerMat> existingMat = playerMatRepo.findByPlayer_IdAndRound_Id(playerId, activeRound.getId());
        if (existingMat.isPresent() && existingMat.get().getDealtCards() != null && !existingMat.get().getDealtCards().isEmpty()) {
            // Return the persisted dealt cards
            return new ArrayList<>(existingMat.get().getDealtCards());
        }

        // No dealt cards exist yet, deal new cards
        PlayerDeck deck = playerDeckRepo.findByPlayer_IdAndGame_Id(playerId, gameId)
                .orElseThrow(() -> new RuntimeException("No deck found for player"));

        //first we add 9 cards to dealtCards from step 1.
        ArrayList<Command> dealtCards = new ArrayList<>();
        //assign deck to availableCards
        List<Command> availableCards = new ArrayList<>(deck.getCards());
        Random random = new Random();
        int cardsNeeded = 9;

        // STEP 1: Draw as many cards as possible from current deck
        while (cardsNeeded > 0 && !availableCards.isEmpty()) {
            int rand = random.nextInt(availableCards.size());
            dealtCards.add(availableCards.get(rand));
            availableCards.remove(rand);
            cardsNeeded--;
        }

        // STEP 2: Here we shuffle discard pile into deck
        if (cardsNeeded > 0 && !deck.getDiscardedCards().isEmpty()) {
            List<Command> discardedCards = new ArrayList<>(deck.getDiscardedCards());
            Collections.shuffle(discardedCards);
            availableCards.addAll(discardedCards);
            deck.getDiscardedCards().clear();

            // STEP 3: Draw remaining cards needed
            while (cardsNeeded > 0 && !availableCards.isEmpty()) {
                int rand = random.nextInt(availableCards.size());
                dealtCards.add(availableCards.get(rand));
                availableCards.remove(rand);
                cardsNeeded--;
            }
        }

        // Update the deck with remaining cards
        deck.setCards(availableCards);
        playerDeckRepo.save(deck);

        // Persist the dealt cards in PlayerMat
        PlayerMat mat = existingMat.orElseGet(() -> {
            PlayerMat newMat = new PlayerMat();
            newMat.setPlayer(playerRepo.getReferenceById(playerId));
            newMat.setRound(activeRound);
            return newMat;
        });
        mat.setDealtCards(new ArrayList<>(dealtCards));
        playerMatRepo.save(mat);

        return dealtCards; // May be less than 9 if both deck + discard < 9
    }

    @Transactional
    public PlayerMat setSelectedCards(UUID playerId, UUID roundId, List<Command> selected) {
        Round round = roundRepo.findById(roundId).orElseThrow();

        PlayerMat mat = playerMatRepo.findByPlayer_IdAndRound_Id(playerId, roundId)
                .orElseGet(() -> {
                    PlayerMat newMat = new PlayerMat();
                    newMat.setPlayer(playerRepo.getReferenceById(playerId));
                    newMat.setRound(round);
                    return newMat;
                });

        mat.setProgramRegisters(new ArrayList<>(selected));
        mat.setSubmitted(true);

        return playerMatRepo.save(mat);
    }

    @Transactional
    public List<Command> getSelectedCards(UUID playerId, UUID roundId) {
        return playerMatRepo.findByPlayer_IdAndRound_Id(playerId, roundId)
                .map(pm -> List.copyOf(pm.getProgramRegisters())) // initializes inside tx
                .orElse(List.of());
    }

    public List<PlayerMat> getPlayerMatsForRound(UUID roundId) {
        return playerMatRepo.findByRound_Id(roundId);
    }


    public List<PlayerMat> getAllMatsForRound(Round activeRound) {
        return playerMatRepo.findAllByRound_Id(activeRound.getId());
    }

    public void discardRemainingCardsOnReboot(UUID playerId, UUID gameId) {
        PlayerDeck deck = playerDeckRepo.findByPlayer_IdAndGame_Id(playerId, gameId)
                .orElseThrow(() -> new RuntimeException("No deck found for player during reboot"));

        //move all remaining deck cards into discarded pile
        List<Command> remainingCards = new ArrayList<>(deck.getCards());
        List<Command> discarded = new ArrayList<>(deck.getDiscardedCards());
        discarded.addAll(remainingCards);

        deck.setDiscardedCards(discarded);
        deck.getCards().clear();

        playerDeckRepo.save(deck);
    }

    public void savePlayerMat(PlayerMat mat) {
        playerMatRepo.save(mat);
    }

    public PlayerMat createAndPersistMat(UUID playerId, Round round) {
        PlayerMat mat = new PlayerMat(playerRepo.getReferenceById(playerId));
        mat.setRound(round);
        mat = playerMatRepo.save(mat);
        return mat;
    }

    public List<Command> getRegistersForMat(UUID matId){
        List<Command> register = playerMatRepo.findRegistersByMatId(matId);
        return register;
    }


}
