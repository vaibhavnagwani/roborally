export default function BoardEnergyCube() {
  return (
    <div
      style={{
        width: "calc(var(--board-tile-size) * 0.64)",
        height: "calc(var(--board-tile-size) * 0.64)",
        position: "relative",
        transformStyle: "preserve-3d",
        transform: "rotateX(15deg) rotateY(-30deg)",
        filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.6))",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #ff9500, #ff6b00)",
          border: "2px solid #cc5500",
          transform: "translateZ(calc(var(--board-tile-size) * 0.32))",
          boxShadow: "inset 0 0 12px rgba(255,107,0,0.5), 0 0 16px rgba(255,107,0,0.8)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #ff7700, #ff5500)",
          border: "2px solid #cc5500",
          transform: "rotateY(90deg) translateZ(calc(var(--board-tile-size) * 0.32))",
          boxShadow: "inset 0 0 12px rgba(255,85,0,0.5), 0 0 16px rgba(255,85,0,0.8)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #ff5500, #cc4400)",
          border: "2px solid #cc5500",
          transform: "rotateX(90deg) translateZ(calc(var(--board-tile-size) * 0.32))",
          boxShadow: "inset 0 0 12px rgba(255,85,0,0.5), 0 0 20px rgba(255,85,0,0.9)",
        }}
      />
    </div>
  )
}