Feature: Programming

  Scenario: Program Player Moves
    Given a game exists with 3 players
    And the game has started
    And the game has an active round
    And then active round starts the Programming phase
    And the players have 9 programming cards to choose from
    And the players have a priority based on the proximity to the antenna
    When a player chooses a programming card
    Then the programming card is added to the round
    And there are no more than 5 programming cards in the round
