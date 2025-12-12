package com.group_e.roborally.model;/*
 *  This file is part of the initial project provided for the
 *  course "Project in Software Development (02362)" held at
 *  DTU Compute at the Technical University of Denmark.
 *
 *  Copyright (C) 2019, 2020: Ekkart Kindler, ekki@dtu.dk
 *
 *  This software is free software; you can redistribute it and/or modify
 *  it under the terms of the GNU General Public License as published by
 *  the Free Software Foundation; version 2 of the License.
 *
 *  This project is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU General Public License for more details.
 *
 *  You should have received a copy of the GNU General Public License
 *  along with this project; if not, write to the Free Software
 *  Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 *
 */

import java.util.List;

/**
 * ...
 *
 * @author Ekkart Kindler, ekki@dtu.dk
 *
 */

public enum Command {

    // This is a very simplistic way of realizing different commands.

    FORWARD("Fwd"),
    FAST_FORWARD("Fast Fwd"),
    FF_FORWARD("Fast Fwd 3"),
    RIGHT("Turn Right"),
    LEFT   ("Turn Left"),
    U_TURN("U-turn"),
//    POWER_UP("Power Up"),
    AGAIN("Again"),
    MOVE_BACKWARD("Back"),
  //  INTERACTIVE("Interactive",  FORWARD, FAST_FORWARD, FF_FORWARD, MOVE_BACKWARD),
    INTERACTIVE("Interactive", FORWARD, FAST_FORWARD, FF_FORWARD, MOVE_BACKWARD),
    INTERACTIVE_L_R_UTURN("Interactive Turns", LEFT, RIGHT, U_TURN);


    final public String displayName;
    final public List<Command> options;
    Command(String displayName, Command... options) {
        this.displayName = displayName;
        this.options = List.of(options);
    }




    public boolean isInteractive() {
        return !options.isEmpty();
    }



}
