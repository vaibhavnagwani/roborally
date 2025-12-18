package com.group_e.roborally.cucumber_steps.services;

import com.group_e.roborally.model.User;
import com.group_e.roborally.services.UserService;
import io.cucumber.java.After;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;
/**
 * @author Andrei Soldan, @s243873@dtu.dk
 */
@SpringBootTest
public class UserServiceTest {

    @Autowired
    private UserService userService;

    private String nickName;
    private User user;


    @Given("I want to register with a nickname {string}")
    public void iHaveANewUserWithTheNickname(String arg0) {
        nickName = arg0;
    }

    @When("I call UserService with the nickname {string}")
    public void iCallUserServiceWithTheNickname(String arg0) {
        user = userService.createUser("testuser", "hashedPassword123", arg0);
    }

    @Then("the result should return a user with that nickname and a new Id")
    public void theResultShouldReturnAUserWithThatNicknameAndANewId() {
        assertEquals(nickName, user.getNickName());
        assertNotNull(user);
        assertNotNull(user.getId());
    }

    @After
    public void removeNewlyCreatedUser() {
        if (user != null) {
            userService.removeUser(user);
            user = null;
        }
    }

}
