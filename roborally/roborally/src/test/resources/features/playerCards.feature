Feature: Player Receive Cards

  Scenario: Player receives programming cards at the start of the Programming phase
    Given a game exists with 2 players
    And the game has started
    And the game has status "IN_PROGRESS"
    When the round is in Programming phase
    Then each player receives 9 programming cards to choose from

  Scenario: Successfully setting selected cards
    Given a game exists with 2 players
    And the game has started
    And the game has status "IN_PROGRESS"
    When the round is in Programming phase
    And each player receives 9 programming cards to choose from
    And the player has 9 programming cards to choose from
    When the player selects 5 programming cards
    Then the player mat stores exactly 5 program registers in same order as selected