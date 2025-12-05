package com.group_e.roborally.model;

import jakarta.persistence.Entity;

@Entity
public class PushPanel extends BoardElement {
    private PushPanelDirection direction;

    public PushPanel(PushPanelDirection direction) {
        this.direction = direction;
        setType("push_panel");
    }

    public PushPanel() { setType("push_panel"); }

    public PushPanelDirection getDirection() { return direction; }

    public void setDirection(PushPanelDirection direction) { this.direction = direction; }
}
