Feature: Player Receive Cards

  Scenario: Player receives programming cards at the start of the Programming phase
    Given a game exists with 2 players
    And the game has started
    And the game has an active round
    When the active round starts the Programming