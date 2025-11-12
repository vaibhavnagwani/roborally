"use client"
import React from "react"
import Image from "next/image"

export default function RebootTokenTile() {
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
                src="https://assets.dized.app/project/3b4b29a3-658f-473d-ad28-713e5757d1b6/en-US/eb51938ff9a3aaa135a6ae051260d1ab/674cfc0d-227c-4ed5-b838-0bfe53cf4d47-d41d8cd98f00b204e9800998ecf8427e.jpg"
                alt="Reboot Token"
                width={70}
                height={70}
                unoptimized
                style={{
                    objectFit: "contain"
                }}
            />
        </div >
    )
}
