"use client"

import { useRef, useState } from "react"
import { Download } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { Stamp } from "./stamp"
import styles from "./postcard-download.module.css"

async function loadImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

async function renderPostcard(castle: boolean, es: boolean, stamp: SVGSVGElement) {
  const svg = stamp.cloneNode(true) as SVGSVGElement
  svg.setAttribute("width", "128")
  svg.setAttribute("height", "128")
  const markup = new XMLSerializer().serializeToString(svg)
  const [scene, seal] = await Promise.all([
    loadImage(castle ? "/sanfelipe.webp" : "/bay.webp"),
    loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup)),
  ])

  const canvas = document.createElement("canvas")
  canvas.width = 1200
  canvas.height = 800
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas unavailable")

  const ink = "#0b2231"
  const gold = "#ffda90"
  const paper = "#fff4dc"
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, 1200, 800)
  const scale = Math.max(1140 / scene.width, 740 / scene.height)
  const w = 1140 / scale
  const h = 740 / scale
  ctx.drawImage(scene, (scene.width - w) / 2, (scene.height - h) / 2, w, h, 30, 30, 1140, 740)

  const shade = ctx.createLinearGradient(0, 390, 0, 770)
  shade.addColorStop(0, "#03162200")
  shade.addColorStop(0.55, "#031622cc")
  shade.addColorStop(1, "#031622")
  ctx.fillStyle = shade
  ctx.fillRect(30, 390, 1140, 380)
  ctx.strokeStyle = gold
  ctx.lineWidth = 2
  ctx.strokeRect(14, 14, 1172, 772)
  ctx.strokeRect(29, 29, 1142, 742)
  ctx.fillStyle = gold
  for (const x of [22, 1178]) {
    for (const y of [22, 778]) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.PI / 4)
      ctx.fillRect(-8, -8, 16, 16)
      ctx.restore()
    }
  }

  ctx.save()
  ctx.translate(1060, 142)
  ctx.rotate(0.12)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(seal, -64, -64)
  ctx.restore()

  const location = castle
    ? (es ? "Castillo San Felipe de Barajas" : "San Felipe de Barajas Castle")
    : (es ? "Bahía de Cartagena" : "Cartagena Bay")
  ctx.font = "24px Georgia, serif"
  ctx.fillText("Cartagena de Indias · Colombia", 76, 576)
  ctx.fillStyle = paper
  ctx.font = "bold 62px Georgia, serif"
  ctx.fillText(location, 74, 650, 1050)
  ctx.fillStyle = gold
  ctx.fillRect(76, 680, 1048, 2)
  ctx.font = "italic 34px Georgia, serif"
  ctx.fillText("Steven Patiño", 76, 731)
  ctx.textAlign = "right"
  ctx.font = "23px Georgia, serif"
  ctx.fillText("stevenpatino.dev/puerto", 1124, 728)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png")
  })
}

export function PostcardDownload({ castle }: { castle: boolean }) {
  const { language } = useLanguage()
  const es = language === "es"
  const stamp = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState<"idle" | "busy" | "error">("idle")

  async function download() {
    setStatus("busy")
    try {
      const svg = stamp.current?.querySelector("svg")
      if (!svg) throw new Error("Stamp unavailable")
      const png = await renderPostcard(castle, es, svg)
      const link = document.createElement("a")
      const url = URL.createObjectURL(png)
      try {
        link.href = url
        link.download = castle ? "cartagena-san-felipe.png" : "cartagena-bahia.png"
        document.body.append(link)
        link.click()
      } finally {
        link.remove()
        // Allow the browser to start reading the PNG before releasing it.
        window.setTimeout(() => URL.revokeObjectURL(url), 30000)
      }
      setStatus("idle")
    } catch {
      setStatus("error")
    }
  }

  return (
    <div className={styles.download}>
      <span hidden ref={stamp}><Stamp place={castle ? "cartography" : "agency"} /></span>
      <button type="button" onClick={download} disabled={status === "busy"} aria-busy={status === "busy"}>
        <Download size={18} aria-hidden="true" />
        {status === "busy"
          ? (es ? "Preparando postal…" : "Preparing postcard…")
          : (es ? "Descargar postal" : "Download postcard")}
      </button>
      {status === "error" && <div role="alert" className={styles.error}>
        {es ? "No se pudo descargar la postal. Inténtalo de nuevo." : "Couldn’t download the postcard. Try again."}
      </div>}
    </div>
  )
}
