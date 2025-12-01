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

// Arrow rotations
const ROTATIONS: Record<string, number> = {
  NORTH: 180, EAST: 270, SOUTH: 0, WEST: 90,
  NORTH_NORTH: 180, EAST_EAST: 270, SOUTH_SOUTH: 0, WEST_WEST: 90,
  NORTH_EAST: 180, EAST_SOUTH: 270, SOUTH_WEST: 0, WEST_NORTH: 90,
  NORTH_WEST: 180, EAST_NORTH: 270, SOUTH_EAST: 0, WEST_SOUTH: 90,
  GO_NORTH_TURN_EAST: 180, GO_EAST_TURN_SOUTH: 270, GO_SOUTH_TURN_WEST: 0, GO_WEST_TURN_NORTH: 90,
  GO_NORTH_TURN_WEST: 90, GO_WEST_TURN_SOUTH: 0, GO_SOUTH_TURN_EAST: 270, GO_EAST_TURN_NORTH: 180,
};

// Green turns
const isGoTurn = (d: ConveyorBeltDirection) => d.startsWith("GO_");
const parseGoTurn = (d: ConveyorBeltDirection): [string, string] => { const p = d.split('_'); return [p[1], p[3]]; };
// Blue turns
const isSeqDouble = (d: ConveyorBeltDirection) => ["SOUTH_WEST", "SOUTH_EAST", "NORTH_WEST", "NORTH_EAST", "WEST_NORTH", "WEST_SOUTH", "EAST_SOUTH", "EAST_NORTH"].includes(d);
const parseSeq = (d: ConveyorBeltDirection): [string, string] => { const p = d.split('_'); return [p[0], p[1]]; };
// Blue conveyor belts
const isDouble = (d: ConveyorBeltDirection) => ["NORTH_NORTH", "EAST_EAST", "SOUTH_SOUTH", "WEST_WEST"].includes(d);

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
    background: "#222", border: "2px solid #444", borderRadius: "7px", position: "relative", overflow: "hidden"
  }}>{children}</div>
);

const ScaledSVG = ({ children, style, viewBox, ...props }: React.SVGProps<SVGSVGElement> & { children: React.ReactNode; viewBox: string }) => {
  const svgStyle = style || {};
  const { zIndex, transform, ...restStyle } = svgStyle as React.CSSProperties;
  
  return (
    <div 
      className="board-icon-wrapper"
      style={{
        zIndex: zIndex || 1,
        transform: transform as string,
      }}
    >
      <svg 
        {...props}
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        style={{
          width: "100%",
          height: "100%",
          ...restStyle,
        }}
      >
        {children}
      </svg>
    </div>
  );
};

export default function ConveyorTile({ direction = "NORTH" }: ConveyorTileProps) {

  // Green turns
  if (isGoTurn(direction)) {
    const [first, second] = parseGoTurn(direction);
    return (
      <Wrapper>
        <ScaledSVG viewBox="0 0 44 44" style={{ zIndex: 1 }}>
          <g style={{ transform: `rotate(${ROTATIONS[first]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="6" width="4" height="18" fill={green} />
          </g>
          <g style={{ transform: `rotate(${ROTATIONS[second]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="22" width="4" height="14" fill={green} />
            <polygon points="17,36 22,43 27,36" fill={green} />
          </g>
        </ScaledSVG>
      </Wrapper>
    );
  }

  // Blue turns
  if (isSeqDouble(direction)) {
    const [first, second] = parseSeq(direction);
    return (
      <Wrapper>
        <ScaledSVG viewBox="0 0 44 44" style={{ zIndex: 1 }}>
          <g style={{ transform: `rotate(${ROTATIONS[first]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="4" width="4" height="10" fill={blue} />
            <polygon points="17,14 22,20 27,14" fill={blue} />
          </g>
          <g style={{ transform: `rotate(${ROTATIONS[second]}deg)`, transformOrigin: "22px 22px" }}>
            <rect x="20" y="22" width="4" height="16" fill={blue} />
            <polygon points="17,36 22,43 27,36" fill={blue} />
          </g>
        </ScaledSVG>
      </Wrapper>
    );
  }

  // Blue conveyor belts
  if (isDouble(direction)) {
    return (
      <Wrapper>
        <ScaledSVG viewBox="0 0 44 44" style={{ zIndex: 1, transform: `rotate(${ROTATIONS[direction]}deg)` }}>
          <rect x="13" y="10" width="6" height="16" fill={blue} />
          <polygon points="10,25 16,35 22,25" fill={blue} />
          <rect x="25" y="10" width="6" height="16" fill={blue} />
          <polygon points="22,25 28,35 34,25" fill={blue} />
        </ScaledSVG>
      </Wrapper>
    );
  }

  // Green conveyor belts
  return (
    <Wrapper>
      <ScaledSVG viewBox="0 0 44 44" style={{ zIndex: 1, transform: `rotate(${ROTATIONS[direction]}deg)` }}>
        <rect x="17" y="10" width="10" height="20" fill={green} />
        <polygon points="12,26 22,38 32,26" fill={green} />
      </ScaledSVG>
    </Wrapper>
  );
}