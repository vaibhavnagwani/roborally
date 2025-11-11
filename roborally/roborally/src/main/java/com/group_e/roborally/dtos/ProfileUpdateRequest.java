package com.group_e.roborally.dtos;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class ProfileUpdateRequest {
    @Size(min = 2, max = 60, message = "Display name must be between 2 and 60 characters")
    private String displayName;

    private String currentPassword;

    @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$",
            message = "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    )
    private String newPassword;

    public ProfileUpdateRequest(String displayName, String currentPassword, String newPassword) {
        this.displayName = displayName;
        this.currentPassword = currentPassword;
        this.newPassword = newPassword;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getCurrentPassword() {
        return currentPassword;
    }

    public String getNewPassword() {
        return newPassword;
    }

    /**
     * Helper to check if password change is requested.
     */
    public boolean isPasswordChangeRequested() {
        return newPassword != null && !newPassword.isBlank();
    }

    /**
     * Helper to check if display name update is requested.
     */
    public boolean isDisplayNameUpdateRequested() {
        return displayName != null && !displayName.isBlank();
    }
}
