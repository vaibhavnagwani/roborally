Feature: Player Location on Board

  Scenario: Player is on a Place on the Board
    Given I registered as a user with nickname "Andrei"
    When I create a new game with the name "NewGame", with the dimensions 5 x 5, and with 5 players via the GameService
    And the new game has a new Board with the name "NewGame"
    Then the player is placed on a an empty Space on the Board
