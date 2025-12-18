#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Player moves into a wall
  Scenario: Move through a wall on the same space
    Given a Random game is created with 2 players and the game is started
    And a player is on a space that has a wall in 1 x 2
    When the player tries to move through the wall
    Then the player remains on the same space in 1 x 2

  Scenario: Move through a wall on the next space
    Given a Random game is created with 2 players and the game is started
    And a player is on a space that is adjacent to a space with a wall in 3 x 5
    And the wall is on the side of the adjacent space opposite to the player's direction
    When the player tries to move into that space
    Then the player remains on the same space in 3 x 5