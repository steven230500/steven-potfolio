import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Steven Patiño — Ingeniero de sistemas y desarrollador full stack en Cartagena, Colombia";

export default async function OGImage() {
  const cartagena = await readFile(
    join(process.cwd(), "public/cartagena-unesco-world-heritage-historic-center.jpg"),
    "base64",
  );

  return new ImageResponse(
    (
      <div style={{ ...size, display: "flex", background: "#091927", color: "#fff6df" }}>
        <img
          src={`data:image/jpeg;base64,${cartagena}`}
          alt=""
          width={630}
          height={630}
          style={{ position: "absolute", right: 0 }}
        />
        <div
          style={{
            ...size,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            backgroundImage: "linear-gradient(90deg, #091927 48%, rgba(9,25,39,0.86) 57%, rgba(9,25,39,0) 82%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 28, color: "#ffdb92" }}>
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
              <circle cx="26" cy="26" r="19" stroke="#ffdb92" strokeWidth="2" />
              <path d="M26 0 31 21 52 26 31 31 26 52 21 31 0 26 21 21Z" fill="#ffdb92" />
              <circle cx="26" cy="26" r="4" fill="#091927" />
            </svg>
            Cartagena, Colombia
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 42 }}>
            <div style={{ fontSize: 94, fontWeight: 700, letterSpacing: -4, marginBottom: 20 }}>Steven Patiño</div>
            <div>Ingeniero de sistemas</div>
            <div>y desarrollador full stack</div>
          </div>
          <div style={{ fontSize: 30, color: "#ffdb92" }}>stevenpatino.dev</div>
        </div>
      </div>
    ),
    size,
  );
}
