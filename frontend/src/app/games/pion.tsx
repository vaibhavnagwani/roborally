import { useState } from "react";


export default class Figure{
    orientation: number;
    position: [number, number];
    boardSpace: [number, number];


    constructor(orientation: number, 
        position: [number,number], 
        boardSpace:[number,number]){

        this.orientation = orientation;
        this.position = position;
        this.boardSpace = boardSpace;
    }

    change_orientation(){
        if (this.orientation < 3){
            this.orientation+=1
            
            return this.orientation;

        } else {
            this.orientation = 0
            return this.orientation;
        }
    }

    movement_logic(orn: number){
        let additionRule: number[] = []

        if (orn == 0){
            additionRule = [0,1] // [x,y] coordinate system
        } else if (orn == 1) {
            additionRule = [1,0]
        } else if (orn == 2) {
            additionRule = [0,-1]
        } else if (orn == 3) {
            additionRule = [-1,0]
        } else {
            additionRule = [0,0]
        }

        return additionRule
    }

    move_button(){
        const dxdy = this.movement_logic(this.orientation);

        const max_x:number = this.boardSpace[0]
        const min_x:number = 0
        const max_y:number = this.boardSpace[1]
        const min_y:number = 0

        const nextX = this.position[0] + dxdy[0];
        const nextY = this.position[1] + dxdy[1];

        if (nextX < min_x || nextX >= max_x || nextY < min_y || nextY >= max_y) {
            return this.position;
        }

        const nextPosition: [number, number] = [nextX, nextY];

        this.position = nextPosition;
        return this.position
    }

    // Try to move by dx,dy if within bounds and not occupied. occupiedPositions is a Set of "x,y" strings
    tryMove(dx: number, dy: number, occupiedPositions: Set<string>){
        const max_x:number = this.boardSpace[0]
        const min_x:number = 0
        const max_y:number = this.boardSpace[1]
        const min_y:number = 0

        const nextX = this.position[0] + dx;
        const nextY = this.position[1] + dy;

        if (nextX < min_x || nextX >= max_x || nextY < min_y || nextY >= max_y) {
            return false
        }

        const key = `${nextX},${nextY}`
        if (occupiedPositions.has(key)) return false

        this.position = [nextX, nextY]
        return true
    }

    // move multiple steps forward according to current orientation, stopping if blocked
    moveSteps(steps: number, occupiedPositions: Set<string>){
        for (let i = 0; i < steps; i++){
            const delta = this.movement_logic(this.orientation)
            const moved = this.tryMove(delta[0], delta[1], occupiedPositions)
            if (!moved) return // stop on first blocked step
        }
    }

    // it doesn't change orientation, just moves backwards
    moveBackward(steps: number, occupiedPositions: Set<string>){
        for (let i = 0; i < steps; i++){
            const delta = this.movement_logic(this.orientation)
            const moved = this.tryMove(-delta[0], -delta[1], occupiedPositions)
            if (!moved) return
        }
    }

    // rotates one step clockwise
    rotateLeft(){
        if (this.orientation < 3) this.orientation += 1
        else this.orientation = 0
        return this.orientation
    }

    // rotates one step counter-clockwise
    rotateRight(){
        if (this.orientation === 0) this.orientation = 3
        else this.orientation -= 1
        return this.orientation
    }

    rotate180(){
        this.orientation = (this.orientation + 2) % 4
        return this.orientation
    }

}