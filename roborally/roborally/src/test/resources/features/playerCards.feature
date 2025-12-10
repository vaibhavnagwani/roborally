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
    And the player has 9 programming cards to choose from
    When the player selects 5 programming cards
    Then the player mat stores exactly 5 program registers in same order as selected


  Scenario: Player draws from discard pile when deck runs low
    Given a game exists with 2 players
    And the game has started
    And the player has 9 programming cards to choose from
    When the player selects 5 programming cards and rest discarded
    # Round 1 done, 4 cards discarded
    And a new round starts
    And the player has 9 programming cards to choose from
    When the player selects 5 programming cards and rest discarded
    # Round 2 done, 8 cards total discarded
    And a new round starts
    Then the player can still draw 9 cards from deck and discard pile combined


  Scenario: Player continues playing until deck is nearly depleted
    Given a game exists with 2 players
    And the game has started
    And the player has 9 programming cards to choose from
    When the player selects 5 programming cards and rest discarded
    # Round 1: Deck 20→11, Discard 0→4
    And a new round starts
    And the player has 9 programming cards to choose from
    When the player selects 5 programming cards and rest discarded
    # Round 2: Deck 11→2, Discard 4→8
    And a new round starts
    And the player has 9 programming cards to choose from
    When the player selects 5 programming cards and rest discarded
    # Round 3: Deck 2→1 (drew 2, shuffled 8, drew 7), Discard 8→4
    And a new round starts
    Then the player can only draw 5 cards from remaining deck and discard pile

  Scenario: Interactive card sends request to client and receives chosen command
    Given a game exists with 2 players
    And the game has started
    And the game has status "IN_PROGRESS"
    When the round is in Programming phase
    And the player has an INTERACTIVE card in their program
    And the server sends an interactive choice request to the client
    When the client responds with the chosen command "LEFT"
    Then the interactive choice service returns the chosen command "LEFT"

