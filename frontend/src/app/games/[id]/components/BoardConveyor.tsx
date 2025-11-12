"use client"
import React from "react";

export type ConveyorBeltDirection =
  | "NORTH" | "EAST" | "SOUTH" | "WEST"
  | "NORTH_NORTH" | "EAST_EAST" | "SOUTH_SOUTH" | "WEST_WEST"
  | "NORTH_EAST" | "EAST_SOUTH" | "SOUTH_WEST" | "WEST_NORTH"
  | "NORTH_WEST" | "EAST_NORTH" | "SOUTH_EAST" | "WEST_SOUTH"
  | "GO_NORTH_TURN_EAST" | "GO_EAST_TURN_SOUTH" | "GO_SOUTH_TURN_WEST" | "GO_WEST_TURN_NORTH"
  | "GO_NORTH_TURN_WEST" | "GO_WEST_TURN_SOUTH" | "GO_SOUTH_TURN_EAST" | "GO_EAST_TURN_NORTH";

type ConveyorTileProps = { direction?: ConveyorBeltDirection };

const blue = "#47c5f5", green = "#47ff65";

const DIR_ROT: Record<string, number> = { NORTH: 180, EAST: 270, SOUTH: 0, WEST: 90 };

const BASE_ROT: Record<string, number> = {
  NORTH: 180, NORTH_NORTH: 180, EAST: 270, EAST_EAST: 270,
  SOUTH: 0, SOUTH_SOUTH: 0, WEST: 90, WEST_WEST: 90,
};

const CORNER_ROT: Record<string, number> = {
  NORTH_EAST: 180, EAST_SOUTH: 270, SOUTH_WEST: 0, WEST_NORTH: 90,
  NORTH_WEST: 180, EAST_NORTH: 270, SOUTH_EAST: 0, WEST_SOUTH: 90,
  GO_NORTH_TURN_EAST: 180, GO_EAST_TURN_SOUTH: 270, GO_SOUTH_TURN_WEST: 0, GO_WEST_TURN_NORTH: 90,
  GO_NORTH_TURN_WEST: 90, GO_WEST_TURN_SOUTH: 0, GO_SOUTH_TURN_EAST: 270, GO_EAST_TURN_NORTH: 180,
};

const ARC_DEF: Record<string, [number, number, number, number]> = {
  NORTH_EAST: [14, 34, 34, 14], EAST_SOUTH: [14, 14, 34, 34], SOUTH_WEST: [34, 14, 14, 34], WEST_NORTH: [34, 34, 14, 14],
  NORTH_WEST: [34, 34, 14, 14], EAST_NORTH: [34, 14, 14, 34], SOUTH_EAST: [14, 14, 34, 34], WEST_SOUTH: [14, 34, 34, 14],
  GO_NORTH_TURN_EAST: [14, 34, 34, 14], GO_EAST_TURN_SOUTH: [14, 14, 34, 34], GO_SOUTH_TURN_WEST: [34, 14, 14, 34],
  GO_WEST_TURN_NORTH: [34, 34, 14, 14], GO_NORTH_TURN_WEST: [34, 34, 14, 14], GO_WEST_TURN_SOUTH: [14, 34, 34, 14],
  GO_SOUTH_TURN_EAST: [14, 14, 34, 34], GO_EAST_TURN_NORTH: [34, 14, 14, 34],
};

const SEQ_DOUBLE = ["SOUTH_WEST", "SOUTH_EAST", "NORTH_WEST", "NORTH_EAST", "WEST_NORTH", "WEST_SOUTH", "EAST_SOUTH", "EAST_NORTH"];
const isGoTurn = (d: ConveyorBeltDirection) => d.startsWith("GO_");
const isSeqDouble = (d: ConveyorBeltDirection) => SEQ_DOUBLE.includes(d);
const isDouble = (d: ConveyorBeltDirection) =>
  d.endsWith("_NORTH") || d.endsWith("_EAST") || d.endsWith("_SOUTH") || d.endsWith("_WEST") ||
  ["NORTH_NORTH", "EAST_EAST", "SOUTH_SOUTH", "WEST_WEST"].includes(d);
const isCorner = (d: ConveyorBeltDirection) =>
  d.includes("_") && !["NORTH_NORTH", "EAST_EAST", "SOUTH_SOUTH", "WEST_WEST"].includes(d) && !isGoTurn(d);

const parseGoTurn = (d: ConveyorBeltDirection): [string, string] => {
  const p = d.split('_'); return [p[1], p[3]];
};
const parseSeq = (d: ConveyorBeltDirection): [string, string] => {
  const p = d.split('_'); return [p[0], p[1]];
};

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
    background: "#222", border: "2px solid #444", borderRadius: "7px", position: "relative", overflow: "hidden"
  }}>{children}</div>
);

export default function ConveyorTile({ direction = "NORTH" }: ConveyorTileProps) {
  if (isGoTurn(direction)) {
    const [f, s] = parseGoTurn(direction);
    return (
      <Wrapper>
        <svg width={60} height={60} viewBox="0 0 44 44" style={{ zIndex: 1 }}>
          <g style={{ transform: `rotate(${DIR_ROT[f]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="6" width="4" height="18" fill={green} />
          </g>
          <g style={{ transform: `rotate(${DIR_ROT[s]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="22" width="4" height="14" fill={green} />
            <polygon points="17,36 22,43 27,36" fill={green} />
          </g>
        </svg>
      </Wrapper>
    );
  }

  if (isSeqDouble(direction)) {
    const [f, s] = parseSeq(direction);
    return (
      <Wrapper>
        <svg width={60} height={60} viewBox="0 0 44 44" style={{ zIndex: 1 }}>
          <g style={{ transform: `rotate(${DIR_ROT[f]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="4" width="4" height="10" fill={blue} />
            <polygon points="17,14 22,20 27,14" fill={blue} />
          </g>
          <g style={{ transform: `rotate(${DIR_ROT[s]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="22" width="4" height="16" fill={blue} />
            <polygon points="17,36 22,43 27,36" fill={blue} />
          </g>
        </svg>
      </Wrapper>
    );
  }

  if (!isCorner(direction)) {
    const rot = BASE_ROT[direction] || 0;
    if (isDouble(direction)) {
      return (
        <Wrapper>
          <svg width={60} height={60} viewBox="0 0 44 44" style={{ zIndex: 1, transform: `rotate(${rot}deg)` }}>
            <rect x="13" y="10" width="6" height="16" fill={blue} />
            <polygon points="10,25 16,35 22,25" fill={blue} />
            <rect x="25" y="10" width="6" height="16" fill={blue} />
            <polygon points="22,25 28,35 34,25" fill={blue} />
          </svg>
        </Wrapper>
      );
    }
    return (
      <Wrapper>
        <svg width={60} height={60} viewBox="0 0 44 44" style={{ zIndex: 1, transform: `rotate(${rot}deg)` }}>
          <rect x="17" y="10" width="10" height="20" fill={green} />
          <polygon points="12,26 22,38 32,26" fill={green} />
        </svg>
      </Wrapper>
    );
  }

  const rotate = CORNER_ROT[direction] || 0;
  const [x1, y1, x2, y2] = ARC_DEF[direction] || [14, 34, 34, 14];

  if (isDouble(direction)) {
    return (
      <Wrapper>
        <svg width={60} height={60} viewBox="0 0 44 44" style={{ zIndex: 1, transform: `rotate(${rotate}deg)` }}>
          <path d={`M${x1} ${y1} A12 12 0 0 1 ${x2} ${y2}`} stroke={blue} strokeWidth="7" fill="none" />
          <polygon points={`${x2 - 2},${y2 - 4} ${x2 + 5},${y2 - 2} ${x2 + 1},${y2 + 4}`} fill={blue} />
          <path d={`M${x1 + 3} ${y1 + 3} A9 9 0 0 1 ${x2 + 3} ${y2 + 3}`} stroke={blue} strokeWidth="4" fill="none" opacity="0.7" />
          <polygon points={`${x2 + 1},${y2} ${x2 + 7},${y2 + 4} ${x2 + 5},${y2 + 11}`} fill={blue} opacity="0.7" />
        </svg>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <svg width={60} height={60} viewBox="0 0 44 44" style={{ zIndex: 1, transform: `rotate(${rotate}deg)` }}>
        <path d={`M${x1} ${y1} A12 12 0 0 1 ${x2} ${y2}`} stroke={green} strokeWidth="7" fill="none" />
        <polygon points={`${x2 - 2},${y2 - 4} ${x2 + 5},${y2 - 2} ${x2 + 1},${y2 + 4}`} fill={green} />
      </svg>
    </Wrapper>
  );
}