export default function BoardLimit() {
  return (
    <div
      style={{
        zIndex: 2,
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        width: "calc(var(--board-tile-size) * 0.08)",
        background: "white",
        borderRadius: 2,
        opacity: 0.9,
      }}
    />
  )
}
