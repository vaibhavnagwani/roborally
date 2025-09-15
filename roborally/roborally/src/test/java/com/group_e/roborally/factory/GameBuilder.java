package com.group_e.roborally.factory;

import com.group_e.roborally.model.Game;
import com.group_e.roborally.model.User;

public class GameBuilder {
    private User owner;
    private String name;
    private int width;
    private int height;
    private int numberOfPlayers;

    public GameBuilder setOwner(User owner) {
        this.owner = owner;
        return this;
    }

    public GameBuilder setName(String name) {
        this.name = name;
        return this;
    }

    public GameBuilder setWidth(int width) {
        this.width = width;
        return this;
    }

    public GameBuilder setHeight(int height) {
        this.height = height;
        return this;
    }

    public GameBuilder setNumberOfPlayers(int numberOfPlayers) {
        this.numberOfPlayers = numberOfPlayers;
        return this;
    }

    public Game build() {
        if (owner == null) {
            throw new IllegalStateException("Owner must be set");
        }
        if (name == null || name.isEmpty()) {
            throw new IllegalStateException("Name must be set");
        }
        if (width <= 0 || height <= 0) {
            throw new IllegalStateException("Width and height must be positive");
        }
        if (numberOfPlayers <= 0) {
            throw new IllegalStateException("Number of players must be positive");
        }
        return new Game(owner, name, width, height, numberOfPlayers);
    }
}