"use client"
import React from "react"
import Image from "next/image"

export default function PriorityAntennaTile() {
    return (
        <div
            style={{
                width: 65,
                height: 65,
                borderRadius: "var(--radius-lg)",
                boxShadow: "0 1.5px 5px 0 rgba(0,0,0,0.20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden"
            }}
        >
            <Image
                src="https://raw.githubusercontent.com/JiananAlvin/image_bed/master/202205021905179.png"
                alt="Priority Antenna"
                width={65}
                height={65}
                unoptimized
                style={{
                    objectFit: "contain"
                }}
            />
        </div >
    )
}
