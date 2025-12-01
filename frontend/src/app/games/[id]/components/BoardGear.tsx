
export default function BoardGear() {
  return (
    <div className="board-icon-wrapper" style={{ 
      fontSize: "calc(var(--board-tile-size) * 0.85)", 
      color: "#ffffff", 
      filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))",
      lineHeight: 1,
    }}>
      ⚙️
    </div>
  )
}