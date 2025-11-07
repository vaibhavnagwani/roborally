#Feature: Player Location on Board
#
#  Scenario: Player is on a Place on the Board
#    Given I registered as a user with nickname "Andrei"
#    When I create a new game with the name "NewGame", with the dimensions 5 x 5, and with 5 players via the GameService
#    And the new game has a new Board with the name "NewGame"
#    And the Board has 2 columns appended to the original 5
#    Then the player is placed on a an empty Space on the Board
#    And the player's position is in the extra columns
#
