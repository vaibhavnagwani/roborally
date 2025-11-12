"use client"

import React from "react"

type BoardLimitProps = {
  x: number
  y: number
}

export default function BoardLimit({ x, y }: BoardLimitProps) {
  return (
    <div
      style={{
        zIndex: 2,
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        width: 5,
        background: "white",
        borderRadius: 2,
        opacity: 0.9,
      }}
    />
  )
}
