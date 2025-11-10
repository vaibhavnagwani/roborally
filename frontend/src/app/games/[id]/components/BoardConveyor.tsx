"use client"
import React from "react"
import { Direction } from "@/types/api"

type ConveyorTileProps = {
  direction?: Direction
}

export default function ConveyorTile({ direction = "NORTH" }: ConveyorTileProps) {
  const rotation: Record<Direction, string> = {
    NORTH: "rotate(0deg)",
    EAST: "rotate(90deg)",
    SOUTH: "rotate(180deg)",
    WEST: "rotate(-90deg)",
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#2d2d2d",
        border: "2px solid #444",
        borderRadius: "8px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Belt texture: dark + medium gray stripes */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            repeating-linear-gradient(
              45deg,
              #333333 0px,
              #333333 8px,
              #3a3a3a 8px,
              #3a3a3a 16px
            )
          `,
          opacity: 0.7,
        }}
      />


      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: "18px solid transparent",
          borderRight: "18px solid transparent",
          borderBottom: "32px solid #aaaaaa",
          transform: rotation[direction],
          zIndex: 1,
        }}
      />
    </div>
  )
}