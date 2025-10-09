package com.group_e.roborally.services;

import java.time.Instant;
import java.util.List;


import com.group_e.roborally.model.*;
import com.group_e.roborally.repositories.GameRepo;
import com.group_e.roborally.repositories.UserRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Objects;
import java.util.UUID;

@Service
public class GameService {

    @Autowired
    private GameRepo gameRepo;
    @Autowired
    private UserService userService;
    @Autowired
    private BoardService boardService;
    @Autowired
    private PlayerService playerService;
    @Autowired
    private PlayerPositionService playerPositionService;
    @Autowired
    private UserRepo userRepo;
    @Autowired
    private WSService wsService;
    @Autowired
    private RoundService roundService;
    @Autowired
    private PlayerMatService playerMatService;


    public Game createGame(UUID userId, String name, int width, int height, int numberOfPlayers) {
        try{
            var user = userService.getUserById(userId);
            Game game = new Game(user, name, width, height, numberOfPlayers);

            gameRepo.save(game);

            var board = boardService.createBoardForTheGame(game, width, height);
            board.initColourSlots(numberOfPlayers);
            board.setGame(game);
            game.setBoard(board);

            user.addGame(game);
            userRepo.save(user);

            joinGame(user, game, null);

            gameRepo.save(game);
            return game;
        }
        catch(Exception e){
            e.printStackTrace();
        }
        return null;
    }

    public Game startGame(UUID userId, UUID gameId) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));

        if (!Objects.equals(game.getOwner().getId(), userId)) {
            throw new RuntimeException("Only the owner can start the game");
        }

        var allPlayers = getAllPlayersInGame(gameId);

        if(allPlayers.size() < 2){
            throw new RuntimeException("At least two players needed to start the game");
        }

        if(game.getStatus() != GameStatus.LOBBY){
            throw new RuntimeException("Only lobby can start the game");
        }

        game.setStatus(GameStatus.IN_PROGRESS);

        var now = Instant.now();

        game.setCreateTime(now);

      //  Round firstRound = roundService.startRound(game, now);
        var firstRound = roundService.createRound(game.getId());
        game.addRound(firstRound);

        gameRepo.save(game);

        wsService.gameStatusChanged(gameId.toString(), GameStatus.IN_PROGRESS.toString());

        // Doing this to fire the event that a round changed its phase
        roundService.setRoundPhase(game.getId(), firstRound.getId(), Phase.PROGRAMMING);

        return game;
    }


    public List<Command> getCardDeckForAPlayer(){
        return playerMatService.getRandomCardsForAPlayer();
    }



    public List<Game> getAllGames() {
        return gameRepo.findAll();
    }

    public List<Player> getAllPlayersInGame(UUID gameId) {
        var game = gameRepo.findById(gameId).get();
        var allPlayers = playerService.getAllPlayersInGame(game.getBoard());
        return allPlayers;
    }

    public Player getPlayerById(UUID playerId) {
        return playerService.getPlayerById(playerId);
    }


    public void joinGame(User user, Game game, Colour colour) {

        var playersInGame = getAllPlayersInGame(game.getId());

        if(playersInGame.size() >= game.getNumberOfPlayers()){
            throw new RuntimeException("Player count exceeded maximum of " + game.getNumberOfPlayers());
        }

        if(game.getStatus() != GameStatus.LOBBY){
            throw new RuntimeException("Game no longer in LOBBY state!");
        }

        var board = game.getBoard();

        Player newPlayer = new Player(user.getNickName(), user);
        newPlayer.setBoard(board);

        if(colour == null){
            board.assignPlayerToFreeSlot(newPlayer);
        }
        else{
            board.assignPLayerToColour(newPlayer, colour);
        }
        playerService.createPlayer(newPlayer);

        var freeSpace = playerPositionService.getFreeSpaceInTheStartingArea(board);
        playerPositionService.addPlayerToPosition(newPlayer, freeSpace, 1, 1, board);

    }

    public List<Colour> getAvailableColours(Game game) {
        var board = game.getBoard();
        return board.getColourSlots().stream()
                .filter(PlayerColourMapping::isFree)
                .map(PlayerColourMapping::getColour)
                .toList();
    }

    public Game getGameById(UUID gameId) {
        return gameRepo.getReferenceById(gameId);
    }

    public void deleteGame(Game game){
        gameRepo.delete(game);
    }

    public Game getStatus(UUID gameId) {
        return gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found with ID: " + gameId));
    }

    @Transactional
    public void submitSelectedCards(UUID gameId, UUID playerId, List<Command> selectedCards) {
        Game game = gameRepo.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));

        Player player = playerService.getPlayerById(playerId);

        if (!player.getBoard().getGame().getId().equals(gameId))
            throw new RuntimeException("Player not part of this game");

        Round activeRound = roundService.getActiveRound(gameId);
        if (activeRound == null)
            throw new RuntimeException("No active round for this game");

        // Set selected cards and mark as submitted
        PlayerMat playerMat = playerMatService.setSelectedCards(playerId, activeRound, selectedCards);


        var allPlayers = getAllPlayersInGame(gameId);
        var allMats = playerMatService.getAllMatsForRound(activeRound);
        // when a player submits, there we create a playerMat and then set the cards and submitted=true
        // allMats.size() == allPlayers.size(); we make sure each player has a mat
        boolean sameCount = allMats.size() == allPlayers.size();
        boolean everyoneSubmitted = allMats.stream().allMatch(PlayerMat::isSubmitted);



        if (sameCount && everyoneSubmitted) {
            roundService.setRoundPhase(gameId, activeRound.getId(), Phase.ACTIVATION);
            allMats.forEach(m -> m.setLocked(true));
            // Save changes if needed
        }


        // get all other players in the game
        // get all the mats from the active round
        // check if nr of mats ´´ players in the game && all mats have 5 commands
        // if yes -- start Activation
    }


}
