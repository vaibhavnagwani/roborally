package com.group_e.roborally.dtos;

public class DeleteAccountRequest {
    private String password;
    private String confirmation;

    public DeleteAccountRequest(String password, String confirmation) {
        this.password = password;
        this.confirmation = confirmation;
    }

    public String getPassword() {
        return password;
    }

    public String getConfirmation() {
        return confirmation;
    }
}
