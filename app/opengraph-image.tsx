import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/constants";

export const alt = `${APP_NAME} — Free, private-by-design Bitcoin donations`;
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
              fontSize: 56,
              fontWeight: 600,
              letterSpacing: "-0.04em",
              lineHeight: 1.1,
              maxWidth: 900,
            }}
          >
            Receive Bitcoin donations. Without unnecessary barriers.
          </div>
          <div
            style={{
              display: "flex",
              color: "#52525b",
              fontSize: 26,
              lineHeight: 1.4,
              maxWidth: 820,
            }}
          >
            Create a free donation page. Privacy-conscious, non-custodial and open source.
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
          <span>No personal data required</span>
          <span>·</span>
          <span>Financial freedom first</span>
        </div>
      </div>
    ),
    { ...size }
  );
}