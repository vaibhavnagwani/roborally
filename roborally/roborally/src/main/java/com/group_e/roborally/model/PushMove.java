package com.group_e.roborally.model;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
public class PushMove {
    public final Player player;
    public final Space from;
    public Space to;

    public PushMove(Player player, Space from, Space to) {
        this.player = player;
        this.from = from;
        this.to = to;
    }

    public Player getPlayer() {
        return player;
    }

    public Space getFrom() {
        return from;
    }

    public Space getTo() {
        return to;
    }
}
