Feature: Round Progress

#  Scenario: Round goes through the Upgrade Phase
#    Given a game that has 2 players
#    And the game has been started
#    And the game has one active round
#    When the round starts
#    Then the round enters the Upgrade phase

  Scenario: Round goes through the Programming Phase
    Given a game that has 2 players
    And the game has been started
    And the game has one active round
    When the round's Upgrade phase ends
    Then the round's Programming phase starts

  Scenario: Round goes through the Activation Phase
    Given a game that has 2 players
    And the game has been started
    And the game has one active round
    When the round's Programming phase ends
    And the players each have 5 programming cards
    Then the round's Activation phase starts



  Scenario: View round information during Programming phase
    Given a game that has 2 players
    And the game has been started
    And the game has one active round
    When the round's Programming phase starts
    Then I should see the information


