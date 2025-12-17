package com.group_e.roborally.services;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.group_e.roborally.model.Board;
import com.group_e.roborally.model.Command;
import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.Heading;
import com.group_e.roborally.model.Player;
import com.group_e.roborally.model.PlayerDeck;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.PlayerDeckRepo;
import com.group_e.roborally.repositories.PlayerRepo;

@Service
public class PlayerService {

    @Autowired
    PlayerRepo playerRepo;
    @Autowired
    GameRepo gameRepo;
    @Autowired
    private PlayerDeckRepo playerDeckRepo;

    public Player createPlayer(Player player) {
        return playerRepo.save(player);
    }


    public List<Player> getAllPlayersInGame(Board board) {
        var players = playerRepo.findByBoard_Id(board.getId());
        return players;
    }

    public Player getPlayerById(UUID playerId) {
        return playerRepo.findById(playerId).orElseThrow(() -> new IllegalArgumentException("Player not found"));
    }

    public void generateDeckForPlayer(Player player, Game game) {
        Random rand = new Random();
        ArrayList<Command> cards = new ArrayList<>();
        int numberOfCards = 20;

        // Separate interactive and non-interactive commands
        List<Command> interactiveCommands = Arrays.stream(Command.values())
                .filter(Command::isInteractive)
                .toList();

        List<Command> regularCommands = Arrays.stream(Command.values())
                .filter(cmd -> !cmd.isInteractive())
                .toList();

        // Generate 20 random cards with 20% chance for interactive cards
        for (int i = 0; i < numberOfCards; i++) {
            double probability = rand.nextDouble();

            if (probability < 0.20) {
                // 20% chance: pick an interactive card
                int randomIndex = rand.nextInt(interactiveCommands.size());
                cards.add(interactiveCommands.get(randomIndex));
            } else {
                // 80% chance: pick a regular card
                int randomIndex = rand.nextInt(regularCommands.size());
                cards.add(regularCommands.get(randomIndex));
            }
        }

        // Create and save the deck entity
        PlayerDeck deck = new PlayerDeck();
        deck.setPlayer(player);
        deck.setGame(game);
        deck.setCards(cards);
        deck.setCreatedAt(new Date());

        playerDeckRepo.save(deck);
        /*
        Random rand = new Random();
        ArrayList<Command> cards = new ArrayList<>();
        int numberOfCards = 20;
        // Get all commands including INTERACTIVE
        Command[] allCommands = Command.values();

        // Generate 20 random cards for the player's deck
        for (int i = 0; i < numberOfCards; i++) {
            int randomIndex = rand.nextInt(allCommands.length);
            cards.add(allCommands[randomIndex]);
        }

        // Create and save the deck entity
        PlayerDeck deck = new PlayerDeck();
        deck.setPlayer(player);
        deck.setGame(game);
        deck.setCards(cards);
        deck.setCreatedAt(new Date());

        playerDeckRepo.save(deck);

         */
    }

    public void AddPlayerDiscardedCards(UUID playerId, UUID gameId, List<Command> discardedCards) {
        Optional<PlayerDeck> optionalDeck = playerDeckRepo.findByPlayer_IdAndGame_Id(playerId, gameId);
        if(optionalDeck.isPresent()) {
            PlayerDeck deck = optionalDeck.get();
            List<Command> currentDiscarded = deck.getDiscardedCards();
            currentDiscarded.addAll(discardedCards);
            deck.setDiscardedCards(currentDiscarded);
            playerDeckRepo.save(deck);
        } else {
            throw new IllegalArgumentException("Player deck not found for the given player and game.");
        }
    }

    public List<Command> getPlayerDiscardedCards(UUID playerId, UUID gameId) {
        Optional<PlayerDeck> optionalDeck = playerDeckRepo.findByPlayer_IdAndGame_Id(playerId, gameId);
        if(optionalDeck.isPresent()) {
            PlayerDeck deck = optionalDeck.get();
            return deck.getDiscardedCards();
        } else {
            throw new IllegalArgumentException("Player deck not found for the given player and game.");
        }
    }


    public void delete(PlayerDeck playerDeck) {
        playerDeckRepo.delete(playerDeck);
    }

    public void deleteByPlayer_IdAndGame_Id(UUID playerId, UUID gameId) {
        Optional<PlayerDeck> deck = playerDeckRepo.findByPlayer_IdAndGame_Id(playerId, gameId);
        deck.ifPresent(playerDeck -> playerDeckRepo.delete(playerDeck));
    }


    public void savePlayer(Player player) {
        playerRepo.save(player);
    }

//    @Transactional
    public void setPlayerHeading(Heading heading, UUID playerId) {
        Player player = getPlayerById(playerId);
        player.setHeading(heading);
        playerRepo.save(player);
    }
}
