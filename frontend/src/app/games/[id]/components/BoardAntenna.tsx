export default function PriorityAntennaTile() {
    return (
        <div
            style={{
                width: "85%",
                height: "85%",
                padding: "2px",
                backgroundColor: "var(--color-text-secondary)",
                border: "1px solid var(--color-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all var(--transition-base)",
                boxShadow: "var(--shadow-sm)",
                position: "relative",
                borderRadius: "var(--radius-md)",
            }}
        >
            <div style={{ fontSize: "24px", color: "#ffffff", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.4))" }}>
                📡
            </div>
        </div >
    )
}