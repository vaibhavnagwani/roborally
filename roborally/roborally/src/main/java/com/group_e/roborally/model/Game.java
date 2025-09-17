package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Getter
@Setter
@Entity
public class Game {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID Id;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "board_id")   // Game table will have board_id FK
    @JsonManagedReference
    private Board board;

    @ManyToOne
    private User owner;

    @Enumerated(EnumType.STRING)
    private GameStatus status = GameStatus.LOBBY;

    private int numberOfPlayers;
    @Transient
    private static final int MIN_PLAYERS = 2;

    @OneToMany(mappedBy = "game", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Round> rounds = new ArrayList<>();

    private Instant startedAt;


    public Game(User owner, String name, int width, int height, int numberOfPlayers)  {
        this.owner = owner;
        this.numberOfPlayers = numberOfPlayers;

        int randomNumberFromNrOfPlayers = (int) (Math.random() * numberOfPlayers);
        this.board = new Board(width, height, name);

        var player = new Player(board, owner.getNickName(), owner);

        for(int i = 0; i < numberOfPlayers; i++){
            this.board.addColour(i);
        }

        try {
            this.board.addPlayer(player, null);
        } catch (DomainException e) {
            throw new RuntimeException(e);
        }
    }
    public Game() {}

    public Board getBoard() {
        return board;
    }

    public void setBoard(Board board) {
        this.board = board;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }

    public GameStatus getStatus() {
        return status;
    }

    public void setStatus(GameStatus status) {
        this.status = status;
    }

    public int getNumberOfPlayers() {
        return numberOfPlayers;
    }

    public void setNumberOfPlayers(int numberOfPlayers) {
        this.numberOfPlayers = numberOfPlayers;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(Instant startedAt) {
        this.startedAt = startedAt;
    }

    public List<Round> getRounds() {
        return rounds;
    }

    public void setRounds(List<Round> rounds) {
        this.rounds = rounds;
    }

    public UUID getId() {
        return Id;
    }

    public void setId(UUID id) {
        Id = id;
    }

    public List<Player> getPlayers() {
        return board != null ? board.getAllPlayers() : new ArrayList<>();
    }

    // The behavior for starting the game
    public void start(User actorId, Instant now) throws DomainException {
      /*  if (!Objects.equals(owner.getId(), actorId))
            throw new DomainException("Only the host can start the game");
        */
        if (status != GameStatus.LOBBY)
            throw new DomainException("Game already started");

        int current = board != null ? board.playerCount() : 0;

        if (current < MIN_PLAYERS)
            throw new DomainException("Not enough players to start (need at least " + MIN_PLAYERS + ")");

        if (current > numberOfPlayers) // numberOfPlayers is capacity
            throw new DomainException("Too many players for this lobby");

        status = GameStatus.IN_PROGRESS;
        startedAt = now;
        // Initialize the first round
        Round firstRound = new Round(this, 1, now);
        rounds.add(firstRound);
    }

    @JsonIgnore
    public int getCurrentRoundNumber()throws DomainException{
        if (rounds.isEmpty()) {
            throw new DomainException("No rounds have been added to the game");
        }
        return rounds.get(rounds.size() - 1).getRoundNumber();
    }

    @JsonIgnore
    public boolean canJoin() {
        return status == GameStatus.LOBBY && board.playerCount() < numberOfPlayers;
    }
}

