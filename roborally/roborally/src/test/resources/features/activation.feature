#/**
#* @author Vaibhav Nagwani, @s242572@dtu.dk
#*/

Feature: Activation
  @critical
  Scenario: Two players activation creates movements and positions
    Given game exists with 2 players
    And game has started
    And game has an active round in the Programming phase
    And every player has 5 programming cards selected for the round
    When activation phase is started for the active round
    Then round should contain 10 movements
    And each movement should have a non null from position and a non null to position
    And every player should have 5 BoardElementPosition entries for that round
    And all players should have used their programming cards

  @critical
  Scenario: players act in correct priority order based on distance to the antenna
    Given game exists with 6 players
    And game has started
    And game has an active round in the Programming phase
    And every player has 5 programming cards selected for the round
    When activation phase is started for the active round
    Then round should contain 30 movements
    Then priority order should be determined from antenna for all players, for each register

  @critical
  Scenario: Player responds to interactive card choice request
    Given game exists with 2 players
    And game has started
    And game has an active round in the Programming phase
    When a player has an INTERACTIVE card in their selected cards
    Then an interactive choice is requested for the player and executed

