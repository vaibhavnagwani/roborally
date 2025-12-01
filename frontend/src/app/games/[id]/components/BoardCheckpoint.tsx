import { BoardPlayer } from "@/types/api"

type CheckpointTileProps = {
    number?: number
    activePlayer: BoardPlayer | null
}

export default function CheckpointTile({ number = 1, activePlayer }: CheckpointTileProps) {
    const checkpointReached = activePlayer?.checkpointsPassed !== undefined && activePlayer.checkpointsPassed >= number
    const backgroundColor = checkpointReached ? "var(--color-accent-green)" : "var(--color-accent-yellow)"
    
    return (
        <div
            style={{
                width: "var(--board-tile-size)",
                height: "var(--board-tile-size)",
                padding: "var(--space-1)",
                backgroundColor: backgroundColor,
                border: "1px solid var(--color-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all var(--transition-base)",
                boxShadow: "var(--shadow-sm)",
                position: "relative",
                borderRadius: "var(--radius-lg)",
            }}
        >
            <div style={{
                position: "absolute",
                top: "2px",
                left: "2px",
                right: "2px",
                bottom: "2px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "calc(var(--board-tile-size) * 0.64)",
                fontWeight: "bold",
                color: "var(--color-text-primary)",
                textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
            }}>
                <div style={{ fontSize: "calc(var(--board-tile-size) * 0.4)", marginBottom: "1px" }}>🚩</div>
                <div style={{ fontSize: "calc(var(--board-tile-size) * 0.32)", color: "white" }}>{number}</div>
            </div>
        </div>
    )
}