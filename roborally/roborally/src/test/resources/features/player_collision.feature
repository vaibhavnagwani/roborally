#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Players collide while moving

  Scenario: A player pushes another player
    Given there are two players in a game and the game is started
    And the host's player is at position (2, 3)
    And the guest's player is at position (3, 3)
    When the host's player moves "EAST" once
    Then the host's player should be at position (3, 3)
    And the guest's player should be at position (4, 3)
