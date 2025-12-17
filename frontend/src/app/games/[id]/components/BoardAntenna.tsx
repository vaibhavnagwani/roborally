/*
  Author: Nathan Ferreira, s243231
*/

export default function PriorityAntennaTile() {
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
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
            <svg viewBox="0 0 100 100" style={{ width: "80%", height: "80%" }}>
                <foreignObject x="0" y="0" width="100" height="100">
                    <div
                        style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "70px",
                            color: "#ffffff",
                            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))",
                        }}
                    >
                        📡
                    </div>
                </foreignObject>
            </svg>
        </div>
    )
}