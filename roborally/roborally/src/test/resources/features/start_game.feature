Feature: Start Game

  Scenario: Host starts the game when more than one player are available
    Given a registered host user with name "HostUser" exists
    And a registered player user with name "Player2" exists
    When the host creates a new game with the name "TestGame", dimensions 5 x 5, and a maximum of 2 players using the GameService
    And the player joins the game
    And the host starts the game
    Then the game starts and status should be "IN_PROGRESS"


