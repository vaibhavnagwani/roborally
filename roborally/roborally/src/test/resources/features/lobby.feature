Feature: create lobby


  Scenario: creating game lobby
    Given a registered user with name "ali"
    When I create a new game with the name "test"
    Then The lobby is created with given host name "ali"




  Scenario: joining game lobby
    Given a registered user with name "ali"
    And a registered user with name different name "veli"
    And I create a new game with the name "test"
    When a user with name "veli" joins the game lobby with name "test"
    Then The lobby has 2 players
