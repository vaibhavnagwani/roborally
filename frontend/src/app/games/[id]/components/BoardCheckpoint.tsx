"use client"
import React from "react"

type CheckpointTileProps = {
    number?: number
}

export default function CheckpointTile({ number = 1 }: CheckpointTileProps) {
    return (
        <div
            style={{
                width: 65,
                height: 65,
                padding: "var(--space-1)",
                backgroundColor: "var(--color-accent-yellow)",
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
                fontSize: "32px",
                fontWeight: "bold",
                color: "var(--color-text-primary)",
                textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
            }}>
                <div style={{ fontSize: "20px", marginBottom: "1px" }}>🚩</div>
                <div style={{ fontSize: "16px" }}>{number}</div>
            </div>
        </div>
    )
}