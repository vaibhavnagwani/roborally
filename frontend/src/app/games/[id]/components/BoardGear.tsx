/*
  Authors: Satrio Muhammad, s242591
*/
export default function BoardGear() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg viewBox="0 0 100 100" style={{ width: "80%", height: "80%" }}>
        <foreignObject x="0" y="0" width="100" height="100">
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "70px",
              color: "#ffffff",
              filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.6))",
            }}
          >
            ⚙️
          </div>
        </foreignObject>
      </svg>
    </div>
  )
}