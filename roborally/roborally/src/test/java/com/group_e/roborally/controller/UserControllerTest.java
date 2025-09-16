package com.group_e.roborally.controller;

import com.group_e.roborally.controllers.UserController;
import com.group_e.roborally.dtos.CreateUserRequest;
import com.group_e.roborally.model.User;
import com.group_e.roborally.services.UserService;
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

        String nickName = "Test nickname";

        UUID fakeId = UUID.randomUUID();
        User newUser = new User(nickName);
        newUser.setId(fakeId);
        when(userService.createUser(nickName)).thenReturn(newUser);

        var createUserRequest = new CreateUserRequest();
        createUserRequest.setNickName(nickName);
        User user = userController.createUser(createUserRequest);

        assertThat(user.getId()).isEqualTo(fakeId);
    }
}
