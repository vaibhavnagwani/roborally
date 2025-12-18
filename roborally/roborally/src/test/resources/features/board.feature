#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Create Board

  Scenario: Create board of type "RISKY_CROSSING"
    Given there are two registered users who want to play a game
    When the host choose the board type "RISKY_CROSSING"
    And the Board is of type "RISKY_CROSSING"
    And the Board has 30 "SECONDARY" spaces
    And the board has 130 spaces
    And the board has as many occupied gears as there are players in the game
    And the players are placed on the gears
    And the board has a checkpoint on position 8 x 7
    And the board has a checkpoint on position 11 x 0
    And the board has 4 walls
    And the board has 46 conveyor belts
    And the board has a reboot token on position 4 x 9
    And the board has a priority antenna on position 0 x 4
    And the board has 3 energy spaces
    And there are 3 energy cubes on the board



