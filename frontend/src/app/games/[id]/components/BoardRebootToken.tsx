import Image from "next/image"

export default function RebootTokenTile() {
    return (
        <div
            style={{
                width: "85%",
                height: "85%",
                borderRadius: "var(--radius-md)",
                boxShadow: "0 1px 3px 0 rgba(0,0,0,0.20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden"
            }}
        >
            <Image
                src="/RebootToken.jpg"
                alt="Reboot Token"
                width={45}
                height={45}
                style={{
                    objectFit: "contain"
                }}
            />
        </div>
    )
}
