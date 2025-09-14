package com.group_e.roborally.model;

import com.group_e.roborally.controllers.UserController;
import com.group_e.roborally.services.UserService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.UUID;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class UserControllerTest {

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    @Test
    void createUser_returnsUUID() {
        UUID fakeId = UUID.randomUUID();
        when(userService.createUser()).thenReturn(fakeId);

        UUID result = userController.createUser();

        assertThat(result).isEqualTo(fakeId);
    }
}
