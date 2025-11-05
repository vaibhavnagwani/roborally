"use client"

export type BoardSeparation = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST'

export interface Separation{
    x: number
    y: number
    direction: BoardSeparation
}

export interface EntryPoint{
    x: number
    y: number
    direction: BoardSeparation
}

export const boardSeparation: Separation[] =[
    {x:2, y:0, direction: 'EAST'},
    {x:2, y:1, direction: 'EAST'},
    {x:2, y:2, direction: 'EAST'},
    {x:2, y:3, direction: 'EAST'},
    {x:2, y:4, direction: 'EAST'},
    {x:2, y:5, direction: 'EAST'},
    {x:2, y:6, direction: 'EAST'},
    {x:2, y:7, direction: 'EAST'},
    {x:2, y:8, direction: 'EAST'},
    {x:2, y:9, direction: 'EAST'},
]

export const boardEntry: EntryPoint[] = [
    {x:2, y:0, direction: 'EAST'},
    {x:2, y:9, direction: 'EAST'},
]