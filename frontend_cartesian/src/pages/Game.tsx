import {Routes, Route, useNavigate, Link} from "react-router-dom";
import { useState } from "react";
import Figure from "./pion";
import Board from "./board";


export default function Gamify(){

    let BoardSpace: [number,number] = [4,7]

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
        <div className="items-center px-36 w-full">

            <div className="mt-5 grid justify-center" style={{ 
                gridTemplateColumns: `repeat(${cols}, 60px)`,
                gridTemplateRows: `repeat(${rows}, 60px)`
            }}>
                {[...Array(rows * cols)].map((_val, index) => {
                    const x = index % cols;
                    const y = Math.floor(index / cols);

                    const isCurrent = pion.position[0] === x && pion.position[1] === y;

                    return (
                        <div
                            key={index}
                            className={`border border-gray-400 opacity-90 flex text-center items-center justify-center px-2 py-2`}
                            style={{ width: 60, height: 60 }}
                        >
                            {isCurrent && (
                                <div
                                    className="w-1 h-1 border-l-[10px] border-r-[10px] border-b-[15px] 
                                               border-l-transparent border-r-transparent border-b-red-700"
                                    style={{ transform: getRotation(pion.orientation) }}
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
            <div className="mt-10 items-center grid grid-cols-2 space-x-5 justify-center w-full bg-slate-200 px-5 py-5">
                <button onClick={handleMove} className="bg-slate-950 text-white hover:bg-slate-700 rounded-md">
                    Move
                </button>
                <button onClick={handleOrientation} className="bg-slate-900 text-white hover:bg-slate-700 rounded-md">
                    Change Orientation
                </button>
            </div>
        </div>
    )
}