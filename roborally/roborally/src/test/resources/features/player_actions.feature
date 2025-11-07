Feature: Player actions
  Scenario: Watch all players' actions on my board so that I can follow their moves and strategies.
    Given a game is existing with 2 players
    And the game started
    And the game has an active round in the Programming phase
    And each player has 5 prog cards selected for the round
    And all players play their selected prog cards
    When the activation phase is started for the active round
    Then I should be able to GET all players' movements from the API