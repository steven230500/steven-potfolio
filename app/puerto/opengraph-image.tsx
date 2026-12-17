import { join } from "node:path"
import { getSharp } from "next/dist/server/image-optimizer"
import { ImageResponse } from "next/og"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const alt = "El puerto de Cartagena — Portafolio interactivo de Steven Patiño en Los Pegasos"

export default async function PortImage() {
  // Use Next's Sharp dependency to decode WebP before handing it to next/og.
  const sharp = getSharp(undefined, undefined)
  const harbor = await sharp(join(process.cwd(), "public/pegasos.webp"))
    .resize(size)
    .png()
    .toBuffer()

  return new ImageResponse(
    (
      <div style={{ ...size, display: "flex", color: "#fff6df", backgroundColor: "#082538" }}>
        <img
          src={`data:image/png;base64,${harbor.toString("base64")}`}
          alt=""
          width={size.width}
          height={size.height}
          style={{ position: "absolute" }}
        />
        <div
          style={{
            ...size,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            backgroundImage: "linear-gradient(90deg, #082538 0%, rgba(8,37,56,0.85) 36%, rgba(8,37,56,0) 80%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#ffda87", fontSize: 26 }}>
            <svg width="48" height="36" viewBox="0 0 48 36" fill="#ffda87">
              <path d="M22 0v23H4zM26 5l15 18H26zM0 26h48l-9 9H9z" />
            </svg>
            Portafolio interactivo
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 96, lineHeight: 1.04, fontWeight: 700, letterSpacing: -4 }}>
            <div>El puerto de</div>
            <div style={{ color: "#ffda87" }}>Cartagena</div>
          </div>
          <div style={{ fontSize: 42, fontWeight: 700 }}>Steven Patiño</div>
        </div>
      </div>
    ),
    size,
  )
}
