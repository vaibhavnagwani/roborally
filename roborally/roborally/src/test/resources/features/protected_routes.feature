Feature: Protected Routes Authentication
  As a system administrator
  I want all game-related endpoints to require authentication
  So that only authenticated users can access game functionality

  Background:
    Given a user exists with username "testuser" and password "TestPass123"
    And the user is authenticated and has a valid JWT token

  Scenario: Create game without authentication
    When I attempt to create a game without authentication
    Then I should receive a 401 Unauthorized response
    And the game should not be created

  Scenario: Create game with invalid token
    When I attempt to create a game with an invalid JWT token
    Then I should receive a 401 Unauthorized response
    And the game should not be created

  Scenario: Create game with valid authentication
    When I attempt to create a game with valid authentication
    Then I should receive a 200 OK response
    And the game should be created successfully

  Scenario: Join game without authentication
    Given a game exists
    When I attempt to join the game without authentication
    Then I should receive a 401 Unauthorized response
    And I should not be added to the game

  Scenario: Join game with invalid token
    Given a game exists
    When I attempt to join the game with an invalid JWT token
    Then I should receive a 401 Unauthorized response
    And I should not be added to the game

  Scenario: Join game with valid authentication
    Given a game exists
    When I attempt to join the game with valid authentication
    Then I should receive a 200 OK response
    And I should be added to the game successfully

  Scenario: Start game without authentication
    Given a game exists
    When I attempt to start the game without authentication
    Then I should receive a 401 Unauthorized response
    And the game should not be started

  Scenario: Start game with valid authentication
    Given a game exists
    When I attempt to start the game with valid authentication
    Then I should receive a 200 OK response

  Scenario: Get available colours without authentication
    Given a game exists
    When I attempt to get available colours without authentication
    Then I should receive a 401 Unauthorized response

  Scenario: Get available colours with valid authentication
    Given a game exists
    When I attempt to get available colours with valid authentication
    Then I should receive a 200 OK response
    And I should get a list of available colours

  Scenario: Get all games without authentication
    When I attempt to get all games without authentication
    Then I should receive a 401 Unauthorized response

  Scenario: Get all games with valid authentication
    When I attempt to get all games with valid authentication
    Then I should receive a 200 OK response
    And I should get a list of games

  Scenario: Access protected endpoint with expired token
    Given I have an expired JWT token
    When I attempt to create a game with the expired token
    Then I should receive a 401 Unauthorized response
    And the game should not be created

  Scenario: Access protected endpoint with malformed Authorization header
    When I attempt to create a game with a malformed Authorization header
    Then I should receive a 401 Unauthorized response
    And the game should not be created