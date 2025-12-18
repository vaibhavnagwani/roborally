#/**
#* @author Vaibhav Nagwani, @s242572@dtu.dk
#*/

Feature: Respawn

  Scenario: Player falls off the main (primary) board
    Given a game exists with 2 players, a reboot token, 2 gears and a pit
    And the game is started
    And each player has 5 cards
    And the game is in the Activation phase
    And the player falls off the main board
    Then the player respawns at a reboot token
    And all the remaining cards in the deck are discarded

  Scenario: Player falls off the secondary board
    Given a game exists with 2 players, a reboot token, 2 gears and a pit
    And the game is started
    And each player has 5 cards
    And the game is in the Activation phase
    And the player falls off the secondary board
    Then the player respawns at a gear position
    And all the remaining cards in the deck are discarded

  Scenario: Player falls into a pit
    Given a game exists with 2 players, a reboot token, 2 gears and a pit
    And the game is started
    And each player has 5 cards
    And the game is in the Activation phase
    And the player falls into a pit
    Then the player respawns at a reboot token
    And all the remaining cards in the deck are discarded
