Feature: Checkpoint Finish Game
  Scenario: Collect a single checkpoint
    Given game is created with 2 players and the game is started
    When a player finishes a move on a checkpoint space
    And there is a checkpoint on the checkpoint space
    Then the player collects the checkpoint space
    And the checkpoint cannot be collected again on that space

  Scenario: Collect all checkpoints and finish the game
    Given game is created with 2 players and the game is started
    When the player collects all checkpoints one by one
    Then the game ends with that player as the winner

  Scenario: Winner is announced through websocket
    Given game is created with 2 players and the game is started
    When the player collects all checkpoints one by one
    Then the websocket announces the winner