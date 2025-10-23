Feature: Start Game

  Scenario: Host starts the game when more than one player are available
    Given a registered host user with name "HostUser" exists
    And the host has created a new game with the name "TestGame", dimensions 5 x 5, and a maximum of 2 players using the GameService
    And the game has a player with the name "HostUser"
    And a guest user exists
    And the guest user has joined the game with an available colour
    When the host starts the game
    Then the game starts and status should be "IN_PROGRESS"
    And the game has the first round



    Scenario: Ending the game when a player wins
    Given a registered host user with name "HostUser" exists
    And the host has created a new game with the name "WinGame", dimensions 5 x 5, and a maximum of 2 players using the GameService
    And the game has a player with the name "HostUser"
    And a guest user exists
    And the guest user has joined the game with an available colour
    And the host starts the game
    When the host ends the game
    Then the game status is finished




