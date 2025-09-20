package com.group_e.roborally.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
public abstract class BoardElement {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    public UUID Id;

    @JsonIgnore
    @OneToMany(mappedBy = "boardElement", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BoardElementPosition> positions = new ArrayList<>();

    public BoardElement() {}


    public UUID getId() {
        return Id;
    }

    public void setId(UUID id) {
        Id = id;
    }

    public List<BoardElementPosition> getPositions() {
        return positions;
    }

    public void setPositions(List<BoardElementPosition> positions) {
        this.positions = positions;
    }
}
