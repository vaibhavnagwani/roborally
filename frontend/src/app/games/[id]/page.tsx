"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react";
import Figure from "../pion";
import Board from "../board";


export default function Gamify(){

    let BoardSpace: [number,number] = [12,8]

    const [board] = useState<Board>(
        new Board(BoardSpace, [1, 1])
    );

    const [pion, setPion] = useState<Figure>(
        new Figure(0, [0, 0], BoardSpace)
    );

    const handleMove = () => {
        const newPosition = pion.move_button();
        setPion(Object.assign(Object.create(Object.getPrototypeOf(pion)), pion));

    };

    const handleOrientation = () => {
        pion.change_orientation();
        setPion(Object.assign(Object.create(Object.getPrototypeOf(pion)), pion)); // force re-render
    };

    const rows = board.boardSpace[1];
    const cols = board.boardSpace[0];

    const getRotation = (orientation: number) => {
        const rotationMap = ["rotate(180deg)", "rotate(90deg)", "rotate(0deg)",  "rotate(-90deg)"];
        return rotationMap[orientation] || "rotate(0deg)";
    };

    return(
        <div style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#f5f5f5",
            color: "black",
            padding: "2rem",
          }}>

            <div style={{
                display: "grid",
                gridTemplateColumns: `repeat(${cols}, 60px)`,
                gridTemplateRows: `repeat(${rows}, 60px)`,
                gap: "1px",
                }}
            >
                {[...Array(rows * cols)].map((_val, index) => {
                    const x = index % cols;
                    const y = Math.floor(index / cols);

                    const isCurrent = pion.position[0] === x && pion.position[1] === y;

                    return (
                        <div
                            key={index}
                            style={{
                                width: 60,
                                height: 60,
                                border: "1px solid black",
                                background: isCurrent ? "#fdd" : "#eee",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            {isCurrent && (
                                <div
                                    style={{
                                    width: 0,
                                    height: 0,
                                    borderLeft: "10px solid transparent",
                                    borderRight: "10px solid transparent",
                                    borderBottom: "15px solid red",
                                    transform: getRotation(pion.orientation),
                                  }}
                                />
                            )}
                            
                        </div>
                    );
                })}

            </div>

            <div className="mt-5 items-center">
                OBJECT at ({pion.position[0]}, {pion.position[1]}) <br />
                Facing: {
                    pion.orientation === 0 ? "Down" :
                    pion.orientation === 1 ? "Right" :
                    pion.orientation === 2 ? "Up" :
                    pion.orientation === 3 ? "Left" : "Unknown"
                }
            </div>
            <div style={{
                    marginTop: 20,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "1rem",
                    background: "#ddd",
                    padding: "1rem",
                    borderRadius: "12px",
                }}>
                <button onClick={handleMove} style={{
                    background: "black",
                    color: "white",
                    padding: "10px",
                    borderRadius: "5px",
                    cursor: "pointer",
                }}>
                    Move
                </button>
                <button onClick={handleOrientation} style={{
                    background: "gray",
                    color: "white",
                    padding: "10px",
                    borderRadius: "5px",
                    cursor: "pointer",
                }}>
                    Rotate
                </button>
            </div>
            <div style={{ marginTop: 20 }}>
                <button style={{
                    background: "red",
                    color: "white",
                    padding: "10px 20px",
                    borderRadius: "8px",
                    border: "1px solid black",
                    cursor: "pointer",
                }}>
                    Execute Programming Card
                </button>
            </div>
            <div style={{
                marginTop: 20,
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "1rem",
                width: "100%",
                maxWidth: "600px",
            }}>
                {[...Array(5)].map((_, i) => (
                    <div key={i} style={{
                        border: "1px solid black",
                        height: "100px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "white",
                    }}>
                    Card Number {i+1}
                    </div>
                ))}
            </div>
            

            
        </div>
    )
}