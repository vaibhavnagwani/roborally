package com.group_e.roborally.dtos.responses;

public class DeleteAccountResponse {
    private String message;

    public DeleteAccountResponse(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }
}