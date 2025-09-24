Feature: Activation
  Scenario: Activate Player Moves
    Given a game exists with 3 players
    And the game has started
    And the game has an active round
    And the round has finished a Programming round
    And the player has 5 programming cards from the Programming phase
    When the active round starts the Activation phase
    Then each of the programming cards for each of the players is activated
    And each move is added to the round and the board
    And the moves follow the rules of the game
    And all players have used their programming cards