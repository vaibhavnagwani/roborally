#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Players collide while moving

  @critical
  Scenario: A player pushes another player
    Given there are two players in a game and the game is started
    And the host's player is at position (2, 3)
    And the guest's player is at position (3, 3)
    When the host's player moves "EAST" once
    Then the host's player should be at position (3, 3)
    And the guest's player should be at position (4, 3)

  @critical
  Scenario: A player pushes another player 2 spaces away
    Given there are two players in a game and the game is started
    And the host's player is at position (1, 3)
    And the guest's player is at position (3, 3)
    When the host's player moves "EAST" twice
    Then the host's player should be at position (3, 3)
    And the guest's player should be at position (4, 3)

  @critical
  Scenario: A player pushes another player 3 spaces away
    Given there are two players in a game and the game is started
    And the host's player is at position (1, 3)
    And the guest's player is at position (2, 3)
    When the host's player moves "EAST" three times
    Then the host's player should be at position (4, 3)
    And the guest's player should be at position (5, 3)

  @critical
  Scenario: Players pushing each other multiple times
    Given there are two players in a game and the game is started
    And the host's player is at position (1, 3)
    And the guest's player is at position (2, 3)
    When the host player moves "EAST" once, the guest player moves "WEST" twice
    Then the host's player should be at position (0, 3)
    And the guest's player should be at position (1, 3)

  @critical
  Scenario: Players pushing each other multiple times in different activations
    Given there are two players in a game and the game is started
    And the host's player is at position (2, 3)
    And the guest's player is at position (2, 4)
    When the host player moves "SOUTH" once, the guest player moves "NORTH" twice, the host player moves three times, the guest player moves once,the host player moves once, the guest player moves twice,the host player moves three times, the guest player moves three times, the host player moves twice, the guest player moves twice,
    Then the host's player should be at position (2, 3)
    And the guest's player should be at position (2, 4)



