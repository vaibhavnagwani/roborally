export default function PriorityAntennaTile() {
    return (
        <div
            style={{
                width: "var(--board-tile-size)",
                height: "var(--board-tile-size)",
                padding: "var(--space-1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all var(--transition-base)",
                boxShadow: "var(--shadow-sm)",
                position: "relative",
                borderRadius: "var(--radius-lg)",
            }}
        >
            <div style={{ fontSize: "32px", color: "#ffffff", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))" }}>
                📡
            </div>
        </div >
    )
}