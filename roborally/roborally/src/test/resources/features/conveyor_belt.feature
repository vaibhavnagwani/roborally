Feature: Player ends a move on a conveyor belt
  Scenario: Player ends move on a SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "SOUTH" conveyor belt
    Then the player is moved one cell to the south

  Scenario: Player ends move on a NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "NORTH" conveyor belt
    Then the player is moved one cell to the north

  Scenario: Player ends move on an EAST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "EAST" conveyor belt
    Then the player is moved one cell to the east

  Scenario: Player ends move on an EAST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "EAST" conveyor belt
    Then the player is moved one cell to the east

  Scenario: Player ends move on a WEST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "WEST" conveyor belt
    Then the player is moved one cell to the west

  Scenario: Player ends move on a SOUTH_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "SOUTH_SOUTH" conveyor belt
    Then the player is moved two cells to the "south"

  Scenario: Player ends move on a NORTH_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "NORTH_NORTH" conveyor belt
    Then the player is moved two cells to the "north"

  Scenario: Player ends move on an EAST_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "EAST_EAST" conveyor belt
    Then the player is moved two cells to the "east"

  Scenario: Player ends move on an EAST_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "EAST_EAST" conveyor belt
    Then the player is moved two cells to the "east"

  Scenario: Player ends move on a WEST_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "WEST_WEST" conveyor belt
    Then the player is moved two cells to the "west"

  Scenario: Player ends move on a SOUTH_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "SOUTH_WEST" conveyor belt
    Then the player is moved one cell to the south
    And the player is moved one cell to the west

  Scenario: Player ends move on a SOUTH_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "SOUTH_EAST" conveyor belt
    Then the player is moved one cell to the south
    And the player is moved one cell to the east

  Scenario: Player ends move on a NORTH_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "NORTH_WEST" conveyor belt
    Then the player is moved one cell to the north
    And the player is moved one cell to the west

  Scenario: Player ends move on a NORTH_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "NORTH_EAST" conveyor belt
    Then the player is moved one cell to the north
    And the player is moved one cell to the east

  Scenario: Player ends move on a WEST_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "WEST_NORTH" conveyor belt
    Then the player is moved one cell to the west
    And the player is moved one cell to the north

  Scenario: Player ends move on a WEST_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "WEST_SOUTH" conveyor belt
    Then the player is moved one cell to the west
    And the player is moved one cell to the south

  Scenario: Player ends move on an EAST_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "EAST_SOUTH" conveyor belt
    Then the player is moved one cell to the east
    And the player is moved one cell to the south

  Scenario: Player ends move on an EAST_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    When a player finishes a move on a "EAST_NORTH" conveyor belt
    Then the player is moved one cell to the east
    And the player is moved one cell to the north

###############################################################################

  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_WEST_TURN_SOUTH" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_WEST_TURN_SOUTH" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_WEST_TURN_SOUTH" conveyor belt
    Then the player heading is "SOUTH"

  Scenario: Player ends move on a GO_WEST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_WEST_TURN_SOUTH" conveyor belt
    Then the player heading is "SOUTH"

###############################################################################

  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_WEST_TURN_NORTH" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_WEST_TURN_NORTH" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_WEST_TURN_NORTH" conveyor belt
    Then the player heading is "NORTH"

  Scenario: Player ends move on a GO_WEST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_WEST_TURN_NORTH" conveyor belt
    Then the player heading is "NORTH"

###############################################################################


  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_EAST_TURN_NORTH" conveyor belt
    Then the player heading is "EAST"

  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_EAST_TURN_NORTH" conveyor belt
    Then the player heading is "EAST"

  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_EAST_TURN_NORTH" conveyor belt
    Then the player heading is "NORTH"

  Scenario: Player ends move on a GO_EAST_TURN_NORTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_EAST_TURN_NORTH" conveyor belt
    Then the player heading is "NORTH"

###############################################################################

  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_NORTH_TURN_WEST" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_NORTH_TURN_WEST" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_NORTH_TURN_WEST" conveyor belt
    Then the player heading is "NORTH"


  Scenario: Player ends move on a GO_NORTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_NORTH_TURN_WEST" conveyor belt
    Then the player heading is "NORTH"
###############################################################################
  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_EAST_TURN_SOUTH" conveyor belt
    Then the player heading is "EAST"

  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_EAST_TURN_SOUTH" conveyor belt
    Then the player heading is "EAST"

  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_EAST_TURN_SOUTH" conveyor belt
    Then the player heading is "SOUTH"

  Scenario: Player ends move on a GO_EAST_TURN_SOUTH conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_EAST_TURN_SOUTH" conveyor belt
    Then the player heading is "SOUTH"

###############################################################################
  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_SOUTH_TURN_EAST" conveyor belt
    Then the player heading is "EAST"

  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_SOUTH_TURN_EAST" conveyor belt
    Then the player heading is "EAST"

  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_SOUTH_TURN_EAST" conveyor belt
    Then the player heading is "SOUTH"

  Scenario: Player ends move on a GO_SOUTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_SOUTH_TURN_EAST" conveyor belt
    Then the player heading is "SOUTH"

###############################################################################
  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_SOUTH_TURN_WEST" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_SOUTH_TURN_WEST" conveyor belt
    Then the player heading is "WEST"

  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_SOUTH_TURN_WEST" conveyor belt
    Then the player heading is "SOUTH"

  Scenario: Player ends move on a GO_SOUTH_TURN_WEST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_SOUTH_TURN_WEST" conveyor belt
    Then the player heading is "SOUTH"

###############################################################################
  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "NORTH"
    When a player finishes a move on a "GO_NORTH_TURN_EAST" conveyor belt
    Then the player heading is "EAST"


  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "SOUTH"
    When a player finishes a move on a "GO_NORTH_TURN_EAST" conveyor belt
    Then the player heading is "EAST"


  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "EAST"
    When a player finishes a move on a "GO_NORTH_TURN_EAST" conveyor belt
    Then the player heading is "NORTH"


  Scenario: Player ends move on a GO_NORTH_TURN_EAST conveyor belt
    Given some game is created with 2 players and the game is started
    And the player was heading "WEST"
    When a player finishes a move on a "GO_NORTH_TURN_EAST" conveyor belt
    Then the player heading is "NORTH"

###############################################################################


#  Scenario: PLayer is pushed by conveyor belt into another player not on conveyor belt
#    Given some game is created with 2 players and the game is started
#    When a player finishes a move on a "SOUTH" conveyor belt
#    And another player is directly south of them
#    Then the first player is stops one position before the second player
