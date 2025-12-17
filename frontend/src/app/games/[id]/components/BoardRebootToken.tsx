import Image from "next/image"

/*
  Author: Nathan Ferreira, s243231
*/

export default function RebootTokenTile() {
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                borderRadius: "var(--radius-lg)",
                boxShadow: "0 1.5px 5px 0 rgba(0,0,0,0.20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden"
            }}
        >
            <Image
                src="/RebootToken.jpg"
                alt="Reboot Token"
                fill
                style={{
                    objectFit: "contain"
                }}
            />
        </div>
    )
}
