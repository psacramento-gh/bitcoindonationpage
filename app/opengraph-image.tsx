import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/constants";

export const alt = `${APP_NAME} — Receive Bitcoin support privately`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(160deg, #fff7ed 0%, #ffffff 45%, #f4f4f5 100%)",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            color: "#c2410c",
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: "-0.02em",
          }}
        >
          {APP_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              color: "#18181b",
              fontSize: 64,
              fontWeight: 600,
              letterSpacing: "-0.04em",
              lineHeight: 1.1,
              maxWidth: 900,
            }}
          >
            A simple, free and privacy-first way to receive support in Bitcoin.
          </div>
          <div
            style={{
              display: "flex",
              color: "#52525b",
              fontSize: 28,
              lineHeight: 1.4,
              maxWidth: 820,
            }}
          >
            No personal-data signup. No platform fees. Donations go directly to your wallet.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 24,
            color: "#71717a",
            fontSize: 22,
          }}
        >
          <span>Open source</span>
          <span>·</span>
          <span>Bitcoin only</span>
          <span>·</span>
          <span>Non-custodial</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
