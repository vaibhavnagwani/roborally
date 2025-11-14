Feature: Checkpoint Finish Game
  Scenario: Collect checkpoint to finish the game
    Given game is created with 2 players and the game is started
    When a player finishes a move on a checkpoint space
    And there is a checkpoint on the checkpoint space
    Then the player collects the checkpoint space
    And the checkpoint cannot be collected again on that space
    And the player has collected all checkpoints
    And the game ends with that player as the winner