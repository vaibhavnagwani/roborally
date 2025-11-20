package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.PlayerDeckRepo;
import com.group_e.roborally.repositories.PlayerMatRepo;
import com.group_e.roborally.repositories.PlayerRepo;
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


    @Transactional
    // Replace the random card generation with deck-based card dealing
    public ArrayList<Command> getRandomCardsForAPlayer(UUID playerId, UUID gameId) {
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

        return dealtCards; // May be less than 9 if both deck + discard < 9
    }

    public PlayerMat createMatForRoundIfNotExists(UUID playerId, Round round, List<Command> selected) {
        PlayerMat existing = playerMatRepo.findByPlayer_IdAndRound_Id(playerId, round.getId()).orElse(null);
        if (existing != null) {
            existing.setProgramRegisters(selected);
            existing = playerMatRepo.save(existing);
            return existing;
        }
        else{

            Player playerRef = playerRepo.getReferenceById(playerId);
            PlayerMat mat = new PlayerMat();
            mat.setPlayer(playerRef);
            mat.setRound(round);
            mat.setProgramRegisters(selected);
            return playerMatRepo.save(mat);
        }
    }
    // no explicit save needed in a @Transactional method
    @Transactional
    public PlayerMat setSelectedCards(UUID playerId, Round round, List<Command> selected) {
        PlayerMat mat = createMatForRoundIfNotExists(playerId, round, selected);
        return mat;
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

//    @Transactional
    public PlayerMat createAndPersistMat(UUID playerId, Round round) {
        PlayerMat mat = new PlayerMat(playerRepo.getReferenceById(playerId));
        mat.setRound(round);
        mat = playerMatRepo.save(mat);
        playerMatRepo.flush(); // forces INSERT now, not later
        return mat;
    }

    public List<Command> getRegistersForMat(UUID matId){
        PlayerMat mat = playerMatRepo.findById(matId)
                .orElseThrow(() -> new IllegalArgumentException("Mat not found: " + matId));

        return new ArrayList<>(mat.getProgramRegisters());
    }


}
