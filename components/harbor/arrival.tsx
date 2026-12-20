"use client"

import { useCallback, useEffect, useRef } from "react"
import { useLanguage } from "@/lib/language-context"
import styles from "./arrival.module.css"

const DURATION = 5000

// Sky and sea run far past the viewBox so short or wide screens never show side bars.
const bands = [
  [-200, 236, "#233a5e"], [36, 18, "#4a4a72"], [54, 16, "#8a5a74"], [70, 14, "#c9706a"],
  [84, 12, "#e8945f"], [96, 14, "#f4bd72"],
] as const

export function Arrival({ onFinish }: { onFinish: () => void }) {
  const { language } = useLanguage()
  const es = language === "es"
  const finish = useRef(onFinish)
  const done = useRef(false)

  useEffect(() => {
    finish.current = onFinish
  }, [onFinish])

  const end = useCallback(() => {
    if (done.current) return
    done.current = true
    finish.current()
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(end, DURATION)
    return () => window.clearTimeout(timer)
  }, [end])

  return (
    <div className={styles.arrival}>
      <svg
        className={styles.scene}
        viewBox="0 0 320 180"
        shapeRendering="crispEdges"
        role="img"
        aria-label={es
          ? "Un velero entra a la bahía de Cartagena frente a las murallas y la Torre del Reloj"
          : "A sailboat enters Cartagena bay facing the city walls and the Clock Tower"}
      >
        {bands.map(([y, height, fill]) => <rect key={y} x="-600" y={y} width="1520" height={height} fill={fill} />)}

        {/* Sun */}
        <path fill="#ffe3a1" d="M56 74h20v4h6v6h4v26H46V84h4v-6h6z" />

        <g fill="#fff4dc" opacity=".7">
          <path d="M20 14h2v2h-2zM98 26h2v2h-2zM142 10h2v2h-2zM232 18h2v2h-2zM296 32h2v2h-2z" />
        </g>
        <g className={styles.clouds} fill="#f6b8a0" opacity=".55">
          <path d="M24 46h24v-4h20v4h16v4H24zM226 30h18v-4h16v4h22v4h-56z" />
        </g>

        {/* La Popa */}
        <path fill="#5d4565" d="M-20 108l30-8h14l16-10h20l14-8h18l14 8h12l18 12 24 6z" />
        <path fill="#f4dcc0" d="M82 76h16v6H82zM86 72h5v4h-5z" />

        {/* Old town roofs */}
        <g fill="#a5565a">
          <path d="M140 92h24v18h-24zM246 88h22v22h-22zM286 94h30v16h-30z" />
        </g>
        <g fill="#d98b62">
          <path d="M150 86h8v6h-8zM268 96h18v14h-18z" />
        </g>
        <path fill="#2f6b55" d="M134 98h8v-4h8v4h4v8h-20zM280 90h10v4h6v8h-22v-8h6z" />

        {/* Walls */}
        <path fill="#b7895a" d="M122 108h214v24H122z" />
        <path fill="#d8ad73" d="M122 104h10v6h6v-6h10v6h6v-6h10v6h6v-6h10v6h88v-6h10v6h6v-6h10v6h6v-6h10v6h6v-6h10v6h10v4H122z" />
        <path fill="#8e6548" d="M128 118h12v3h-12zM156 124h14v3h-14zM264 118h14v3h-14zM292 125h12v3h-12zM122 132h214v4H122z" />

        {/* Sentry box */}
        <path fill="#e8c48a" d="M122 92h14v20h-14z" />
        <path fill="#8e4a42" d="M120 90h18v4h-18zM124 86h10v4h-10zM128 82h2v4h-2z" />
        <path fill="#3a2b35" d="M127 98h4v8h-4z" />

        {/* Torre del Reloj */}
        <path fill="#f2bd4f" d="M186 88h54v44h-54zM200 52h26v36h-26z" />
        <path fill="#fff4dc" d="M184 86h58v4h-58zM198 70h30v3h-30zM197 51h32v4h-32zM190 94h4v38h-4zM232 94h4v38h-4zM202 55h3v31h-3zM221 55h3v31h-3z" />
        {/* Spire */}
        <path fill="#f2bd4f" d="M205 38h16v13h-16z" />
        <path fill="#3a2b35" d="M210 42h6v9h-6z" />
        <path fill="#fff4dc" d="M203 36h20v3h-20z" />
        <path fill="#a5483f" d="M206 30h14v6h-14zM209 25h8v5h-8z" />
        <path fill="#ffe3a1" d="M212 16h2v9h-2zM208 18h10v2h-10z" />
        {/* Clock */}
        <path fill="#fff4dc" d="M209 57h8v2h2v8h-2v2h-8v-2h-2v-8h2z" />
        <path fill="#233a5e" d="M212 59h2v5h3v2h-5z" />
        {/* Gates */}
        <path fill="#3a2b35" d="M206 108h4v-4h8v4h4v24h-16zM195 117h3v-3h3v3h3v15h-9zM224 117h3v-3h3v3h3v15h-9z" />

        {/* Palms */}
        <g>
          <path fill="#6b4434" d="M302 100h4v32h-4zM172 108h3v24h-3z" />
          <path fill="#245c47" d="M292 96h8v-4h8v4h10v5h-6v-3h-6v6h-6v-5h-8zM164 104h7v-3h7v3h7v5h-5v-3h-5v5h-4v-4h-7z" />
        </g>

        {/* Bay */}
        <rect x="-600" y="136" width="1520" height="400" fill="#14566a" />
        <rect x="-600" y="152" width="1520" height="400" fill="#0f455a" />
        <rect x="-600" y="166" width="1520" height="400" fill="#0b2f42" />
        <g fill="#f4bd72" opacity=".65">
          <path d="M48 138h36v2H48zM56 144h22v2H56zM50 151h14v2H50zM70 157h16v2H70zM196 139h34v2h-34zM204 146h16v2h-16z" />
        </g>
        <g className={styles.waves} fill="#7fc4bd">
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M${i * 40 - 320} 142h10v2h-10zM${i * 40 - 300} 156h14v2h-14zM${i * 40 - 312} 172h18v2h-18z`} />
          ))}
        </g>

        {/* Boat */}
        <g className={styles.boat}>
          <g className={styles.bob}>
            <path fill="#4a2c2a" d="M126 112h3v42h-3z" />
            <path fill="#fff4dc" d="M129 116h6v6h6v6h6v6h6v6h6v6h-30z" />
            <path fill="#e8d5b5" d="M126 120h-5v8h-5v8h-5v8h-5v4h20z" />
            <path fill="#ef6f55" d="M129 112h14v4h-4v4h-10z" />
            <path fill="#8e4a42" d="M96 152h70v4h-4v5h-6v4h-48v-4h-8v-5h-4z" />
            <path fill="#ffda90" d="M96 152h70v3H96z" />
            <path fill="#3a2b35" d="M104 165h52v2h-52z" />
          </g>
          <path fill="#d8f0e6" d="M76 164h20v2H76zM60 168h24v2H60zM90 169h70v2H90z" opacity=".75" />
        </g>
      </svg>

      <div className={styles.footer}>
        <p>
          <strong>{es ? "Bienvenido a Cartagena" : "Welcome to Cartagena"}</strong>
          <span>{es ? "Atracando en la bahía…" : "Docking in the bay…"}</span>
        </p>
        <button type="button" onClick={end}>{es ? "Saltar y entrar" : "Skip and enter"}</button>
      </div>
      <div className={styles.progress} aria-hidden><span style={{ animationDuration: `${DURATION}ms` }} /></div>
    </div>
  )
}
