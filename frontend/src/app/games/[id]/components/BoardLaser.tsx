import { Direction } from "@/types/api"

type BoardLaserProps = {
  direction: Direction
}

export default function BoardLaser({ direction }: BoardLaserProps) {
  const rotation: Record<Direction, string> = {
    NORTH: "rotate(0deg)",
    EAST: "rotate(90deg)",
    SOUTH: "rotate(180deg)",
    WEST: "rotate(-90deg)",
  }

  const tileSize = "var(--board-tile-size)"
  const iconSize = "var(--board-icon-size)"
  
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          width: `calc(${tileSize} * 0.24)`,
          height: `calc(${tileSize} * 0.24)`,
          backgroundColor: "#ff3333",
          border: `calc(${tileSize} * 0.04) solid #ffffff`,
          borderRadius: "50%",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 6,
          boxShadow: `0 0 calc(${tileSize} * 0.12) #ff3333`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: direction === "NORTH" || direction === "SOUTH" ? `calc(${tileSize} * 0.08)` : `calc(${tileSize} * 0.9)`,
          height: direction === "NORTH" || direction === "SOUTH" ? `calc(${tileSize} * 0.9)` : `calc(${tileSize} * 0.08)`,
          background: "linear-gradient(90deg, transparent, #ff3333, transparent)",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) ${rotation[direction]}`,
          transformOrigin: "center",
          zIndex: 5,
        }}
      />
    </div>
  )
}