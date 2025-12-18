import { BoardPlayer } from "@/types/api"

/*
  Authors:
  Nathan Ferreira, s243231
  Satrio Muhammad, s242591
*/

type CheckpointTileProps = {
    number?: number
    activePlayer: BoardPlayer | null
}

export default function CheckpointTile({ number = 1, activePlayer }: CheckpointTileProps) {
    const checkpointReached = activePlayer?.checkpointsPassed !== undefined && activePlayer.checkpointsPassed >= number
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                padding: "var(--space-1)",
                backgroundColor: checkpointReached ? "var(--color-accent-green)" : "var(--color-accent-yellow)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all var(--transition-base)",
                boxShadow: "var(--shadow-sm)",
                position: "relative",
                borderRadius: "var(--radius-lg)",
            }}
        >
            <svg viewBox="0 0 100 100" style={{ width: "90%", height: "90%" }}>
                <foreignObject x="0" y="0" width="100" height="100">
                    <div
                        style={{
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: "bold",
                            color: "var(--color-text-primary)",
                            textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
                        }}
                    >
                        <div style={{ fontSize: "45px", lineHeight: 1 }}>🚩</div>
                        <div style={{ fontSize: "35px", lineHeight: 1 }}>{number}</div>
                    </div>
                </foreignObject>
            </svg>
        </div>
    )
}