Feature: Checkpoint Finish Game
  Scenario: Two players collect checkpoint 1, then one collects checkpoint 2 and wins
    Given game is created with 2 players and the game is started
    When both players move to checkpoint 1
    Then both players have collected checkpoint 1
    When the first player moves to checkpoint 2
    Then that player wins the game

  Scenario: Player cannot collect a higher checkpoint before the first one
    Given game is created with 2 players and the game is started
    When the first player moves to checkpoint 2 without collecting checkpoint 1
    Then the player should still have zero collected checkpoints

  Scenario: Winner is announced through websocket
    Given game is created with 2 players and the game is started
    When both players move to checkpoint 1
    When the first player moves to checkpoint 2
    Then the websocket announces the winner