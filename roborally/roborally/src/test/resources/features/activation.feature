Feature: Activation
  Scenario: Activate Player Moves
    Given a game exists with 3 players
    And the game has started
    And the game has an active round
    And the round has finished a Programming round
    ## 5 commands in the round's list
    And the player has 5 programming cards from the Programming phase
    When the active round starts the Activation phase
    ## for each command - create a new movement with the command
    ## calculate new position from it (the to in the Movement)
    Then each of the programming cards for each of the players is activated
    ## store the moves with the round id
    And each move is added to the round and the board
    ## this concerns the logic - players pushing/falling from the board, etc.
    And the moves follow the rules of the game
    ## goes through the whole list of playerCommands in the round
    And all players have used their programming cards