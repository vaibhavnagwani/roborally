package com.group_e.roborally.services;

import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.PlayerMatRepo;
import com.group_e.roborally.repositories.PlayerRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class PlayerMatService {

    @Autowired
    package com.group_e.roborally.services;

    import com.group_e.roborally.model.*;
    import com.group_e.roborally.repositories.PlayerMatRepo;
    import com.group_e.roborally.repositories.PlayerRepo;
    import jakarta.transaction.Transactional;
    import org.springframework.beans.factory.annotation.Autowired;
    import org.springframework.stereotype.Service;

    import java.util.*;

    @Service
    public class PlayerMatService {

        @Autowired
        private PlayerMatRepo playerMatRepo;

        @Autowired
        private PlayerRepo playerRepo;

        public void createPlayerMatForPlayer(Player player) {
            PlayerMat playerMat = new PlayerMat(player);
            playerMatRepo.save(playerMat);
        }

        public ArrayList<Command> getRandomCardsForAPlayer() {
            Random rand = new Random();
            int numberOfCards = 9;
            ArrayList<Command> dealtCards = new ArrayList<>();
            for (int i = 0; i < numberOfCards; i++) {
                int randomIndex = rand.nextInt(Command.values().length);
                Command randomCommand = Command.values()[randomIndex];
                dealtCards.add(randomCommand);
            }
            return dealtCards;
        }

        public PlayerMat createMatForRoundIfNotExists(UUID playerId, Round round) {
            PlayerMat existing = playerMatRepo.findByPlayer_IdAndRound_Id(playerId, round.getId()).orElse(null);
            if (existing != null) {
                return existing;
            }
            Player playerRef = playerRepo.getReferenceById(playerId);
            PlayerMat mat = new PlayerMat();
            mat.setPlayer(playerRef);
            mat.setRound(round);
            return playerMatRepo.save(mat);
        }

        // no explicit save needed in a @Transactional method
        @Transactional
        public PlayerMat setSelectedCards(UUID playerId, Round round, List<Command> selected) {

            // Use the camelCase helper method name and set the registers
            PlayerMat mat = createMatForRoundIfNotExists(playerId, round);
            mat.setProgramRegisters(selected);
            mat.setSubmitted(true);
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
    }
