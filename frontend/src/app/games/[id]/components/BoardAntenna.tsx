
"use client"

import React from "react"

export default function PriorityAntennaTile() {
    return (
        <div
            style={{
                width: 65,
                height: 65,
                padding: "var(--space-1)",
                backgroundColor: "var(--color-text-secondary)",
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
            <div style={{ fontSize: "36px", color: "#ffffff", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))" }}>
                📡
            </div>
        </div >
    )
}