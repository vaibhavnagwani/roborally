"use client"

import { useState } from "react"
import Board from "../board"
import Figure from "../pion"
import {Player, createPlayers, defaultGameVariable} from "../manipulate_"

export default function Gamify() {

    const { gameID, boardSpace, playerNumber } = defaultGameVariable

    const gameId = gameID

    let BoardSpace: [number, number] = boardSpace
    const [board] = useState<Board>(new Board(BoardSpace, [1, 1]))

    const numPlayers = playerNumber
    const [players, setPlayers] = useState<Player[]>(() =>
    createPlayers(numPlayers, BoardSpace))

    const [activePlayerId, setActivePlayerId] = useState<string | null>(null)
    const [pion, setPion] = useState<Figure>(players[0]?.pion || new Figure(0, [1, 1], BoardSpace))

    const handleMove = () => {
        pion.move_button();
        setPion(Object.assign(Object.create(Object.getPrototypeOf(pion)), pion)); // force re-render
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
        <div className="container" style={{ 
            minHeight: "100vh",
            padding: "var(--space-6) var(--space-2)",
            maxWidth: "1400px",
        }}>
            {/* Game Board */}
            <div className="flex flex-center" style={{ marginBottom: "var(--space-8)" }}>
                <div className="card card-metallic" style={{ padding: "var(--space-2)" }}>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: `repeat(${cols}, 65px)`,
                        gridTemplateRows: `repeat(${rows}, 65px)`,
                        gap: "2px",
                        backgroundColor: "var(--color-bg-primary)",
                        padding: "var(--space-2)",
                        borderRadius: "var(--radius-md)",
                        border: "2px solid var(--color-border-accent)",
                    }}>
                        {[...Array(rows * cols)].map((_val, index) => {
                            const x = index % cols;
                            const y = Math.floor(index / cols);
                            const isCurrent = pion.position[0] === x && pion.position[1] === y;

                            return (
                                <div
                                    key={index}
                                    className="card"
                                    style={{
                                        width: 65,
                                        height: 65,
                                        padding: "var(--space-1)",
                                        backgroundColor: isCurrent ? "var(--color-robot-purple-light)" : "var(--color-bg-secondary)",
                                        border: isCurrent ? "2px solid var(--color-robot-purple)" : "1px solid var(--color-border)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        transition: "all var(--transition-base)",
                                        boxShadow: isCurrent ? "var(--shadow-glow)" : "var(--shadow-sm)",
                                    }}
                                >
                                    {isCurrent && (
                                        <div
                                            style={{
                                                width: 0,
                                                height: 0,
                                                borderLeft: "10px solid transparent",
                                                borderRight: "10px solid transparent",
                                                borderBottom: "15px solid var(--color-robot-purple)",
                                                transform: getRotation(pion.orientation),
                                                filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
                                            }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
            {/* Control Buttons */}
            <div className="card" style={{ marginBottom: "var(--space-6)" }}>
                <h3 className="text-semibold text-primary" style={{ marginBottom: "var(--space-4)" }}>
                    Robot Controls (dev purposes)
                </h3>
                <div className="grid grid-2 gap-medium">
                    <button 
                        onClick={handleMove} 
                        className="btn btn-primary btn-lg"
                    >
                        Move Forward
                    </button>
                    <button 
                        onClick={handleOrientation} 
                        className="btn btn-secondary btn-lg"
                    >
                        Rotate Right
                    </button>
                </div>
            </div>

            {/* Programming Cards */}
            <div className="card" style={{ marginBottom: "var(--space-6)" }}>
                <h3 className="text-semibold text-primary" style={{ marginBottom: "var(--space-4)" }}>
                    Programming Cards
                </h3>
                <div className="grid grid-3 gap-medium">
                    {[...Array(5)].map((_, i) => (
                        <div 
                            key={i} 
                            className="card card-elevated cursor-pointer"
                            style={{
                                height: "120px",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: "var(--color-bg-card)",
                                transition: "all var(--transition-base)",
                            }}
                        >
                            <div style={{
                                width: "40px",
                                height: "40px",
                                backgroundColor: "var(--color-accent-blue)",
                                borderRadius: "var(--radius-md)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: "var(--space-2)",
                                color: "var(--color-text-inverse)",
                                fontWeight: "var(--font-weight-bold)",
                            }}>
                                {i + 1}
                            </div>
                            <p className="text-small text-secondary text-center">
                                Card {i + 1}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Execute Button */}
            <div className="text-center">
                <button className="btn btn-robot btn-xl">
                    Execute Programming Cards
                </button>
            </div>
        </div>
    )
}