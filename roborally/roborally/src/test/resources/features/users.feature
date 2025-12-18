#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Register New User

  Scenario: New user registered
    Given I want to register with a nickname "Andrei"
    When I call UserService with the nickname "Andrei"
    Then the result should return a user with that nickname and a new Id