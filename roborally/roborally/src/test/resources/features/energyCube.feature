#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Energy Cube
  Scenario: Collect Energy Cube
    Given a game is created with 2 players and the game is started
    When a player finishes a move on a energy space
    And there is an energy cube on the energy space
    Then the player collects the energy space
    And the energy cube cannot be collected again on that space