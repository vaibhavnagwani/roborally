#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Successful Game Creation

  @critical
  Scenario: New game creation
    Given a registered user with nickname "Andrei" exists
    When I create a new game with the name "NewGame", with the board of type "RISKY_CROSSING", and with 5 players
    Then I am the owner of the game
    And I am the only player in the game
    And I am assigned a colour from the colours on the Board
    And the game has a new Board with the name "NewGame"
    And the game's Board is of type "RISKY_CROSSING"
    And the game's Board has 30 "SECONDARY" spaces
    And the board has 5 available colours
    And the game's board has 130 spaces
    And the game has the status "LOBBY"





