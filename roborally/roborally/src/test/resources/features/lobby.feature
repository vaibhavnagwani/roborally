Feature: create lobby
  @smoke
  Scenario: creating game lobby
    Given a registered user with name "ali"
    When I create a new game with the name "test"
    Then The lobby is created with given host name "ali"

  @critical
  Scenario: joining game lobby
    Given a registered user with name "ali"
    And a registered user with name different name "veli"
    When I create a new game with the name "test"
    And a user with name "veli" joins the game lobby with name "test"
    Then The lobby has 2 players

  Scenario: kicking player from game lobby
    Given a registered user with name "ali"
    And a registered user with name different name "veli"
    And I create a new game with the name "test"
    And a user with name "veli" joins the game lobby with name "test"
    When I kick the user with name "guestuser" from the game lobby with name "test"
    Then The player has been kicked and the lobby has 1 player
