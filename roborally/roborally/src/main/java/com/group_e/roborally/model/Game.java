package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Entity
public class Game {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID Id;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "board_id")
    @JsonManagedReference
    private Board board;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JsonManagedReference
    private User owner;

    @Enumerated(EnumType.STRING)
    private GameStatus status = GameStatus.LOBBY;

    private int numberOfPlayers;

    @Transient
    private static final int MIN_PLAYERS = 2;

    @OneToMany(mappedBy = "game", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Round> rounds = new ArrayList<>();

    private Instant createTime;

    private String name;

    public Game(User owner, String name, int width, int height, int numberOfPlayers)  {
        this.owner = owner;
        this.numberOfPlayers = numberOfPlayers;
        this.name = name;

//        this.board = new Board(width, height, name);

//        for (int i = 0; i < numberOfPlayers; i++) {
//            this.board.addColour(i);
//        }

//        var ownerPlayer = new Player(board, owner.getNickName(), owner);
//        var ownerPlayer = new Player(owner.getNickName(), owner);

//        try {
//            this.board.addPlayer(ownerPlayer, null);
//        } catch (Exception e) {
//            throw new RuntimeException(e);
//        }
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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
        return createTime;
    }

    public void setStartedAt(Instant startedAt) {
        this.createTime = startedAt;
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

//    public List<Player> getPlayers() {
//        return board != null ? board.getAllPlayers() : new ArrayList<>();
//    }

//    public boolean start(User host) {
//        if (status != GameStatus.LOBBY) {
//            return false;
//        }

//        int current = (board != null) ? board.playerCount() : 0;

//        if (current < 2) {
//            return false;
//        }
//
//        boolean capacityEnabled = numberOfPlayers > 0;
//        if (capacityEnabled && current > numberOfPlayers) {
//            return false;
//        }

//        status = GameStatus.IN_PROGRESS;
//        var now = Instant.now();
//        createTime = now;
//        Round firstRound = new Round(this, 1, now);
//        rounds.add(firstRound);
//        return true;
//    }

//    @JsonIgnore
//    public int getCurrentRoundNumber(){
//        return rounds.get(rounds.size() - 1).getRoundNumber();
//    }

//    @JsonIgnore
//    public boolean canJoin() {
//        if (status == GameStatus.IN_PROGRESS || status == GameStatus.FINISHED) {
//            return false;
//        }
//
//        if (board == null || owner == null) {
//            return false;
//        }
//
//        int current = board.playerCount();
//
//        if (current >= numberOfPlayers) {
//            return false;
//        }
//        return true;
//    }

//    public void join(User guest){
//        if (!canJoin() || board == null || guest == null) return;
//
//        // TODO: prevent the same user joining twice
//        Player newPlayer = new Player( guest.getNickName(), guest);
//        try {
//            board.addPlayer(newPlayer, null);
//        } catch (Exception e) {
//            throw new RuntimeException(e);
//        }
//    }
}
