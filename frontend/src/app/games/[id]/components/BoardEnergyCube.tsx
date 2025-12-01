export default function BoardEnergyCube() {
  return (
    <div
      className="board-icon-wrapper"
      style={{
        position: "relative",
        transformStyle: "preserve-3d",
        transform: "rotateX(15deg) rotateY(-30deg)",
        filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.6))",
        width: "calc(var(--board-tile-size) * 0.75)",
        height: "calc(var(--board-tile-size) * 0.75)",
        minWidth: "30px",
        minHeight: "30px",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            background: "linear-gradient(135deg, #ff9500, #ff6b00)",
            border: "2px solid #cc5500",
            transform: "translateZ(16px)",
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
            transform: "rotateY(90deg) translateZ(16px)",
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
            transform: "rotateX(90deg) translateZ(16px)",
            boxShadow: "inset 0 0 12px rgba(255,85,0,0.5), 0 0 20px rgba(255,85,0,0.9)",
          }}
        />
      </div>
    </div>
  )
}