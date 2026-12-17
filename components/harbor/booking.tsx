"use client"

import { useRef, useState } from "react"
import { projects } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./booking.module.css"

const reserday = projects.find((project) => project.name === "Reserday")!
const capacity = 4
const fare = 120_000

function Crossing() {
  return (
    <svg className={styles.crossing} viewBox="0 0 144 96" aria-hidden="true">
      <circle cx="92" cy="39" r="34" fill="#ffce73" />
      <path d="M8 64Q30 48 53 61Q85 68 113 54Q128 47 142 57V69H8Z" fill="#67c8b8" />
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M11 23q6-2 10 4q1-7 8-8M33 11q4-1 7 3q1-5 6-6M64 60V16" />
        <path d="M64 17l18 4-18 5" fill="#ce6338" />
      </g>
      <path d="M59 26L27 58h32zm10 3v29h35z" fill="#fffaf0" stroke="currentColor" strokeWidth="2" />
      <path d="M17 63h104l-16 15H32z" fill="currentColor" />
      <path d="M35 68h69" stroke="#ffda90" strokeWidth="2" strokeDasharray="5 5" />
      <path d="M3 78q11-6 23 0t23 0t23 0t23 0t23 0t23 0M22 87q10-5 20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#00766c" strokeWidth="3" />
    </svg>
  )
}

function BoardingCode() {
  return (
    <svg className={styles.code} viewBox="-2 -2 25 25" fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
      {[ [0, 0], [14, 0], [0, 14] ].map(([x, y]) => (
        <path key={x + "-" + y} transform={`translate(${x} ${y})`} fillRule="evenodd" d="M0 0h7v7H0zM1 1h5v5H1zM2 2h3v3H2z" />
      ))}
      <path d="M8 0h2v2H8zM11 1h2v4h-1V3h-1zM9 3h1v3h2v1H8V5h1zM0 8h3v2H0zM4 8h1v1h2v2H4zM8 8h3v1h2v2h-3v2H8zM14 8h2v2h-2zM17 9h2V8h2v4h-1v-1h-3zM1 11h2v2H1zM5 12h2v1H5zM12 12h4v2h-3v2h-2v-2h1zM17 12h2v3h-2zM8 14h2v4H8zM14 15h2v2h-2zM19 15h2v3h-3v-1h1zM11 17h2v2h-2zM8 19h2v2H8zM13 20v-2h4v3h-1v-1zM19 19h2v2h-2z" />
    </svg>
  )
}

export function Booking({ onComplete }: { onComplete: () => void }) {
  const { language } = useLanguage()
  const es = language === "es"
  const [count, setCount] = useState(1)
  const [stage, setStage] = useState<"booking" | "paid" | "boarded">("booking")
  const completed = useRef(false)
  const total = (count * fare).toLocaleString(es ? "es-CO" : "en-US")
  const passengers = es ? (count === 1 ? "pasajero" : "pasajeros") : (count === 1 ? "passenger" : "passengers")

  function advance() {
    if (stage === "booking") {
      setStage("paid")
    } else if (stage === "paid") {
      setStage("boarded")
      if (!completed.current) {
        completed.current = true
        onComplete()
      }
    } else {
      setCount(1)
      setStage("booking")
    }
  }

  return (
    <div className={styles.booking} lang={language}>
      <p className={styles.notice}>
        {es ? "Simulación sin datos personales ni cobros reales." : "Simulation only. No personal data or real charges."}
      </p>
      <div className={styles.ticket}>
        <div className={styles.row}>
          <div>
            <span>{es ? "Cartagena · Islas del Rosario" : "Cartagena · Rosario Islands"}</span>
            <strong className={styles.island}>Isla Grande</strong>
            <span>La Bodeguita · 08:00 – 16:00</span>
          </div>
          <Crossing />
        </div>
        <div className={styles.tear} />
        <div className={styles.row}>
          <div role="status" aria-atomic="true">
            {stage === "booking" ? (
              <>
                <strong>{es ? "Pasajeros" : "Passengers"}</strong>
                <span className={styles.hidden}>{count} {passengers}. </span>
                <span>{count === capacity
                  ? (es ? "Cupo completo" : "Boat full")
                  : (es ? "Hasta 4 por viaje" : "Up to 4 per trip")}</span>
                <b>Total COP {total}</b>
              </>
            ) : (
              <>
                <strong className={stage === "boarded" ? styles.stamp : undefined}>
                  {stage === "paid"
                    ? (es ? "Pase de embarque" : "Boarding pass")
                    : (es ? "✓ A bordo" : "✓ On board")}
                </strong>
                <span>{es ? "Pago simulado" : "Simulated payment"} · COP {total}</span>
                <b>{count} {passengers} · RD-083</b>
              </>
            )}
          </div>
          {stage === "booking" ? (
            <div className={styles.counter}>
              <button type="button" aria-label={es ? "Quitar pasajero" : "Remove passenger"} disabled={count === 1} onClick={() => setCount(count - 1)}>−</button>
              <b>{count}</b>
              <button type="button" aria-label={es ? "Añadir pasajero" : "Add passenger"} disabled={count === capacity} onClick={() => setCount(count + 1)}>+</button>
            </div>
          ) : <BoardingCode />}
        </div>
      </div>
      <button type="button" className={styles.action} onClick={advance}>
        {stage === "booking" ? (es ? "Simular pago" : "Simulate payment")
          : stage === "paid" ? (es ? "Validar embarque" : "Validate boarding")
          : (es ? "Volver a probar" : "Try again")}
      </button>
      <p className={styles.about}>
        <a href={reserday.url} target="_blank" rel="noopener noreferrer">
          {reserday.name} ({reserday.status}) <span aria-hidden="true">↗</span>
        </a>{" "}
        {es ? "La app en Flutter usa una API en Go detrás de KrakenD y procesa pagos con Wompi."
          : "The Flutter app uses a Go API behind KrakenD and processes payments with Wompi."}
      </p>
    </div>
  )
}
