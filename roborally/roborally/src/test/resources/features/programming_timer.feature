Feature: Programming phase timer

  Scenario: Timer starts when only one player remains unsubmitted
    Given a fresh game with 3 players
    And the fresh game has been started
    And the current round is set to Programming phase
    When 2 players submit their programming cards
    Then the programming timer should have started for the round
    And the round should have a programming end time set

  Scenario: Timer expires and unsubmitted player is auto-filled
    Given a fresh game with 3 players
    And the fresh game has been started
    And the current round is set to Programming phase
    When 2 players submit their programming cards
    And the programming timer expires
    Then the remaining player should have auto-filled registers
    And the activation phase should have started

  Scenario: WebSocket event is fired when timer starts
    Given a fresh game with 3 players
    And the fresh game has been started
    And the current round is set to Programming phase
    When 2 players submit their programming cards
    Then the programming timer should have started for the round
