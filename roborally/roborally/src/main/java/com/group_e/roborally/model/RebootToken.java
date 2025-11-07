package com.group_e.roborally.model;

import jakarta.persistence.Entity;

@Entity
public class RebootToken extends BoardElement{

    public RebootToken() {
        super();
        setType("reboot_token");
    }
}
