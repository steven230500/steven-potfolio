"use client"

import { useEffect, useRef, useState } from "react"
import { Download } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import type { District } from "@/lib/harbor/plaza"
import type { WeatherMode } from "@/lib/harbor/progress"
import styles from "./travel-camera.module.css"

const places: Record<District, { es: string; en: string }> = {
  pegasos: { es: "Los Pegasos", en: "Los Pegasos" },
  getsemani: { es: "Getsemaní", en: "Getsemaní" },
  sanfelipe: { es: "Castillo San Felipe", en: "San Felipe Castle" },
  vault: { es: "Bóveda de San Felipe", en: "San Felipe Vault" },
}

const ink = "#0b2231"
const gold = "#ffda90"
const paper = "#fff4dc"

// Weather is a CSS layer over the game, so it has to be painted onto the copy.
function paintWeather(ctx: CanvasRenderingContext2D, weather: WeatherMode, w: number, h: number) {
  if (weather === "clear") return
  const shade = ctx.createLinearGradient(0, 0, w, h)
  const stops = weather === "sunset"
    ? ["#ffb34729", "#f6503829", "#4b194861"]
    : ["#10274873", "#23618438", "#08385552"]
  stops.forEach((color, index) => shade.addColorStop(index / 2, color))
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, w, h)

  if (weather === "sunset") {
    const glow = ctx.createRadialGradient(0, h * 0.08, 0, 0, h * 0.08, Math.max(w, h) * 0.85)
    glow.addColorStop(0, "#ffdf78a6")
    glow.addColorStop(0.5, "#ff913b42")
    glow.addColorStop(1, "#ff913b00")
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
    return
  }

  // Fixed pseudo-random pattern: the preview and every download match.
  ctx.fillStyle = "#d7faff66"
  const drops = Math.round((w * h) / 4200)
  for (let i = 0; i < drops; i++) {
    const x = (i * 137.51) % w
    const y = (i * 89.77 + (i % 7) * 31) % h
    for (let step = 0; step < 4; step++) ctx.fillRect(Math.round(x - step), Math.round(y + step * 4), 1, 4)
  }
}

function compose(target: HTMLCanvasElement, scene: HTMLCanvasElement, options: {
  title: string
  weather: WeatherMode
  framed: boolean
}) {
  const ctx = target.getContext("2d")
  if (!ctx) throw new Error("Canvas unavailable")

  const scale = Math.min(3, 1440 / Math.max(scene.width, scene.height))
  const w = Math.max(1, Math.round(scene.width * scale))
  const h = Math.max(1, Math.round(scene.height * scale))
  const unit = Math.max(2, Math.round(Math.min(w, h) / 136))
  const edge = options.framed ? unit * 5 : 0
  const footer = unit * 24
  target.width = w + edge * 2
  target.height = options.framed ? h + edge + footer : h

  ctx.imageSmoothingEnabled = false
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, target.width, target.height)
  ctx.save()
  ctx.translate(edge, edge)
  ctx.beginPath()
  ctx.rect(0, 0, w, h)
  ctx.clip()
  ctx.drawImage(scene, 0, 0, w, h)
  paintWeather(ctx, options.weather, w, h)
  ctx.restore()

  if (!options.framed) return
  const top = target.height - footer
  const left = edge
  const room = target.width - left * 2
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = paper
  ctx.font = `bold ${unit * 8}px "Courier New", monospace`
  ctx.fillText(options.title, left, top + unit * 11, room)
  ctx.fillStyle = gold
  ctx.font = `bold ${unit * 5}px "Courier New", monospace`
  ctx.fillText("Cartagena de Indias", left, top + unit * 19, room * 0.56)
  ctx.textAlign = "right"
  ctx.fillText("Steven Patiño", left + room, top + unit * 19, room * 0.4)

  // Stepped corners and a dashed stamp-like border.
  ctx.fillStyle = gold
  for (let x = unit * 4; x < target.width - unit * 4; x += unit * 4) {
    ctx.fillRect(x, unit, unit * 2, unit)
    ctx.fillRect(x, target.height - unit * 2, unit * 2, unit)
  }
  for (let y = unit * 4; y < target.height - unit * 4; y += unit * 4) {
    ctx.fillRect(unit, y, unit, unit * 2)
    ctx.fillRect(target.width - unit * 2, y, unit, unit * 2)
  }
  for (const x of [unit, target.width - unit * 3]) {
    for (const y of [unit, target.height - unit * 3]) ctx.fillRect(x, y, unit * 2, unit * 2)
  }
}

type Props = { canvas: HTMLCanvasElement | null; district: District; night: boolean; weather: WeatherMode }

export function TravelCamera({ canvas, district, night, weather }: Props) {
  const { language } = useLanguage()
  const es = language === "es"
  const preview = useRef<HTMLCanvasElement>(null)
  const [framed, setFramed] = useState(true)
  const [status, setStatus] = useState<"loading" | "ready" | "busy" | "error">("loading")
  const [downloadFailed, setDownloadFailed] = useState(false)
  const title = places[district][language]
  const mode: WeatherMode = district === "vault" ? "clear" : weather

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        if (!canvas?.width || !canvas.height || !preview.current) throw new Error("No view")
        compose(preview.current, canvas, { title, weather: mode, framed })
        setStatus("ready")
      } catch {
        setStatus("error")
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [canvas, title, mode, framed])

  function download() {
    const source = preview.current
    if (!source) return
    setStatus("busy")
    setDownloadFailed(false)
    const fail = () => {
      setDownloadFailed(true)
      setStatus("ready")
    }
    try {
      source.toBlob(blob => {
        if (!blob) return fail()
        const link = document.createElement("a")
        const url = URL.createObjectURL(blob)
        try {
          link.href = url
          link.download = `cartagena-${district}.png`
          document.body.append(link)
          link.click()
          setStatus("ready")
        } catch {
          fail()
        } finally {
          link.remove()
          // Allow the browser to start reading the PNG before releasing it.
          window.setTimeout(() => URL.revokeObjectURL(url), 30000)
        }
      }, "image/png")
    } catch {
      fail()
    }
  }

  const sky = district === "vault"
    ? (es ? "interior" : "indoors")
    : `${night ? (es ? "de noche" : "at night") : (es ? "de día" : "by day")}${
      mode === "rain" ? (es ? ", con lluvia" : ", in the rain") : mode === "sunset" ? (es ? ", al atardecer" : ", at sunset") : ""}`

  return (
    <div className={styles.camera} lang={language} data-testid="travel-camera">
      <p>{es ? "Tu vista, sin controles, lista para guardar como postal." : "Your view, without controls, ready to keep as a postcard."}</p>
      <canvas ref={preview} className={styles.preview} hidden={status === "error"} role="img"
        aria-label={`${es ? "Vista previa de la postal" : "Postcard preview"}: ${title}, ${sky}`} />
      {status === "error" ? <p role="alert" className={styles.error}>
        {es ? "No se pudo capturar la vista. Cierra la cámara y vuelve a abrirla." : "Couldn’t capture the view. Close the camera and open it again."}
      </p> : <>
        <div className={styles.controls}>
          <label>
            <input type="checkbox" checked={framed} onChange={event => setFramed(event.target.checked)} />
            {es ? "Marco de postal" : "Postcard frame"}
          </label>
          <button type="button" onClick={download} disabled={status !== "ready"} aria-busy={status !== "ready"}>
            <Download size={18} aria-hidden="true" />
            {status === "ready" ? (es ? "Descargar PNG" : "Download PNG") : (es ? "Preparando…" : "Preparing…")}
          </button>
        </div>
        {downloadFailed && <p role="alert" className={styles.error}>
          {es ? "No se pudo descargar. Inténtalo de nuevo." : "Couldn’t download. Try again."}
        </p>}
      </>}
    </div>
  )
}
