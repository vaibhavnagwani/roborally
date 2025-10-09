package com.group_e.roborally.dtos.responses;

public class ErrorResponse {
    private String message;
    private String field;
    private String code;
    private long timestamp;

    public ErrorResponse(String message, String field, String code, long timestamp) {
        this.message = message;
        this.field = field;
        this.code = code;
        this.timestamp = timestamp;
    }

    public String getMessage() {
        return message;
    }

    public String getField() {
        return field;
    }

    public String getCode() {
        return code;
    }

    public long getTimestamp() {
        return timestamp;
    }
}