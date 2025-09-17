package com.group_e.roborally.cucumber_steps.models;

import com.group_e.roborally.model.*;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
public class StartGameSteps {

    User host;

    Player player;
    Game game;
    Board board;

    @Given("a registered host user with name {string} exists")
    public void a_registered_host_user_with_name_exists(String string) {
      host = new User(string);
    }
    @Given("a registered player user with name {string} exists")
    public void a_registered_player_user_with_name_exists(String string) {
        board = new Board(10,10,"TestBoard");
        player = new Player(board, "RED", "player1", new User(string));
    }
    @When("the host creates a new game with the name {string}, dimensions {int} x {int}, and a maximum of {int} players using the GameService")
    public void the_host_creates_a_new_game_with_the_name_dimensions_x_and_a_maximum_of_players_using_the_game_service(String string, int int1, int int2, int int3) {
        game = new Game(host, string, int1, int2, int3);
    }
    @When("the player joins the game")
    public void the_player_joins_the_game()   {
        game.join(player);
    }
    @When("the host starts the game")
    public void the_host_starts_the_game() {
        //another players must join before the game can start
        game.join(player);
        boolean started = game.start(host);
        assertTrue(started, "Game should start");

    }
    @Then("the game starts and status should be {string}")
    public void the_game_starts_and_status_should_be(String string) {
        assertTrue(game.getStatus() == GameStatus.IN_PROGRESS, "Game status should be IN_PROGRESS");
    }

}
