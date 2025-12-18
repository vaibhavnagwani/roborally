#/**
#* @author Andrei Soldan, @s243873@dtu.dk
#*/
Feature: Player ends a move on a conveyor belt
  Scenario: Player ends move on a SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "SOUTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the south
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "NORTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the north
    And the new position was created through a conveyor belt move


  Scenario: Player ends move on an EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the east
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on an EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the east
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "WEST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the west
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a SOUTH_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "SOUTH_SOUTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved two cells to the "south"
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a NORTH_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "NORTH_NORTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved two cells to the "north"
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on an EAST_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "EAST_EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved two cells to the "east"
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on an EAST_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "EAST_EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved two cells to the "east"
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a WEST_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "WEST_WEST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved two cells to the "west"
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a SOUTH_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "SOUTH_WEST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the south
    And the player is moved one cell to the west
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a SOUTH_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "SOUTH_EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the south
    And the player is moved one cell to the east
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a NORTH_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "NORTH_WEST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the north
    And the player is moved one cell to the west
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a NORTH_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "NORTH_EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the north
    And the player is moved one cell to the east
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a WEST_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "WEST_NORTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the west
    And the player is moved one cell to the north
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a WEST_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "WEST_SOUTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the west
    And the player is moved one cell to the south
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on an EAST_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "EAST_SOUTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the east
    And the player is moved one cell to the south
    And the new position was created through a conveyor belt move

  Scenario: Player ends move on an EAST_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And a player is positioned on a "EAST_NORTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player is moved one cell to the east
    And the player is moved one cell to the north
    And the new position was created through a conveyor belt move

###############################################################################

  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    And a player is positioned on a "GO_WEST_TURN_SOUTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player heading is "WEST"
    And the new position was created through a conveyor belt move

#  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_WEST_TURN_SOUTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "WEST"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_WEST_TURN_SOUTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "SOUTH"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "WEST"
#    And a player is positioned on a "GO_WEST_TURN_SOUTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "SOUTH"
#    And the new position was created through a conveyor belt move

###############################################################################

  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    And a player is positioned on a "GO_WEST_TURN_NORTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player heading is "WEST"
    And the new position was created through a conveyor belt move

#  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_WEST_TURN_NORTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "WEST"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_WEST_TURN_NORTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "NORTH"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "WEST"
#    And a player is positioned on a "GO_WEST_TURN_NORTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "NORTH"
#    And the new position was created through a conveyor belt move

###############################################################################


#  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "NORTH"
#    And a player is positioned on a "GO_EAST_TURN_NORTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "EAST"
#    And the new position was created through a conveyor belt move

#  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_EAST_TURN_NORTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "EAST"
#    And the new position was created through a conveyor belt move

#  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_EAST_TURN_NORTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "NORTH"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "WEST"
#    And a player is positioned on a "GO_EAST_TURN_NORTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "NORTH"
#    And the new position was created through a conveyor belt move

###############################################################################

#  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "NORTH"
#    And a player is positioned on a "GO_NORTH_TURN_WEST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "WEST"
#    And the new position was created through a conveyor belt move

#  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_NORTH_TURN_WEST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "WEST"
#    And the new position was created through a conveyor belt move
#
  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    And a player is positioned on a "GO_NORTH_TURN_WEST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player heading is "NORTH"
    And the new position was created through a conveyor belt move
#
#
#  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_NORTH_TURN_WEST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "NORTH"
#    And the new position was created through a conveyor belt move
###############################################################################
#  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "NORTH"
#    And a player is positioned on a "GO_EAST_TURN_SOUTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "EAST"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_EAST_TURN_SOUTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "EAST"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_EAST_TURN_SOUTH" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "SOUTH"
#    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    And a player is positioned on a "GO_EAST_TURN_SOUTH" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player heading is "SOUTH"
    And the new position was created through a conveyor belt move

###############################################################################
  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    And a player is positioned on a "GO_SOUTH_TURN_EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player heading is "EAST"
    And the new position was created through a conveyor belt move

#  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_SOUTH_TURN_EAST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "EAST"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_SOUTH_TURN_EAST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "SOUTH"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "WEST"
#    And a player is positioned on a "GO_SOUTH_TURN_EAST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "SOUTH"
#    And the new position was created through a conveyor belt move

###############################################################################
#  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "NORTH"
#    And a player is positioned on a "GO_SOUTH_TURN_WEST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "WEST"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_SOUTH_TURN_WEST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "WEST"
#    And the new position was created through a conveyor belt move
#
#  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_SOUTH_TURN_WEST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "SOUTH"
#    And the new position was created through a conveyor belt move

  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    And a player is positioned on a "GO_SOUTH_TURN_WEST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player heading is "SOUTH"
    And the new position was created through a conveyor belt move

###############################################################################
  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    And a player is positioned on a "GO_NORTH_TURN_EAST" conveyor belt
    And the players have submitted non-moving cards for the round
    Then the player heading is "EAST"
    And the new position was created through a conveyor belt move

#
#  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "SOUTH"
#    And a player is positioned on a "GO_NORTH_TURN_EAST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "EAST"
#    And the new position was created through a conveyor belt move
#
#
#  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "EAST"
#    And a player is positioned on a "GO_NORTH_TURN_EAST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "NORTH"
#    And the new position was created through a conveyor belt move
#
#
#  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
#    Given some game is created with 2 players and the game is started
#    And the player was heading "WEST"
#    And a player is positioned on a "GO_NORTH_TURN_EAST" conveyor belt
#    And the players have submitted non-moving cards for the round
#    Then the player heading is "NORTH"
#    And the new position was created through a conveyor belt move

###############################################################################


#  Scenario: PLayer is pushed by conveyor belt into another player not on conveyor belt
#    Given some game is created with 2 players and the game is started
#    And a player is positioned on a "SOUTH" conveyor belt
#    And another player is directly south of them
#    Then the first player is stops one position before the second player
