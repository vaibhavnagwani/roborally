Feature: Player actions
  Scenario: Watch all players' actions on my board so that I can follow their moves and strategies.
    Given game exists with 2 players
    And game has started
    And game has an active round in the Programming phase
    And each player has 5 programming cards selected for the round
    When activation phase is started for the active round
    Then I should be able to GET all players' movements from the API