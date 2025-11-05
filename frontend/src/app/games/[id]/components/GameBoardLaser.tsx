"use client"

export type LaserDiretion = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST'

export interface Laser{
    x: number
    y: number
    direction: LaserDiretion
}

export const laserRiskyCrossing: Laser[] =[
    {x:7, y:2, direction: 'EAST'},
    {x:6, y:5, direction: 'EAST'},
    {x:9, y:4, direction: 'EAST'},   
]