import Image from "next/image"

export default function RebootTokenTile() {
    return (
        <div
            style={{
                width: "var(--board-tile-size)",
                height: "var(--board-tile-size)",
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
                width={70}
                height={70}
                style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain"
                }}
            />
        </div>
    )
}
