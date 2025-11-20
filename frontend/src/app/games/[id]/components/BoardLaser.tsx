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

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          width: "20%",
          height: "20%",
          minWidth: "8px",
          minHeight: "8px",
          backgroundColor: "#ff3333",
          border: "1px solid #ffffff",
          borderRadius: "50%",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 6,
          boxShadow: "0 0 3px #ff3333",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: direction === "NORTH" || direction === "SOUTH" ? "8%" : "85%",
          height: direction === "NORTH" || direction === "SOUTH" ? "85%" : "8%",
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