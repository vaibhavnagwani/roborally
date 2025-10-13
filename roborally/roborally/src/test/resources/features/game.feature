Feature: Successful Game Creation

  Scenario: New game creation
    Given a registered user with nickname "Andrei" exists
    When I create a new game with the name "NewGame", with the dimensions 5 x 5, and with 5 players
    Then I am the owner of the game
    And I am the only player in the game
    And I am assigned a colour from the colours on the Board
    And the game has a new Board with the name "NewGame"
    And the Board has at least one checkpoint on it
    And the board has 5 available colours
    And the board has 35 spaces
    And the game has the status "LOBBY"

  Scenario: End game
    Given a registered user with nickname "Andrei" exists
    And the game with the name "NewGame" exists
    And the user is the game's owner
    And the game has been started
    When I end the game
    Then the game has the status ended
    And the game cannot be started again



