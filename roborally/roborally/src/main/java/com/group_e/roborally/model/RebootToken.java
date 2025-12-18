package com.group_e.roborally.model;

import jakarta.persistence.Entity;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@Entity
public class RebootToken extends BoardElement{

    public RebootToken() {
        super();
        setType("reboot_token");
    }
}
