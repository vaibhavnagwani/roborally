export default function PriorityAntennaTile() {
    return (
        <div
            style={{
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
            <div className="board-icon-wrapper" style={{ 
                fontSize: "calc(var(--board-tile-size) * 0.65)", 
            }}>
                📡
            </div>
        </div >
    )
}