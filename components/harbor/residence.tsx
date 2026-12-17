"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import { projects } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./residence.module.css"

const ihabitar = projects.find((project) => project.name === "iHabitar")!
const ticket = "SOL-0417"
const hop = 650

type Team = "gate" | "maintenance" | "admin" | "cleaning"
type Stage = "report" | "sending" | "queued" | "resolved"

const teams: { id: Team; es: string; en: string; hint?: { es: string; en: string } }[] = [
  { id: "gate", es: "Portería", en: "Front desk", hint: {
    es: "Portería recibe visitas y paquetes, no atiende fugas.",
    en: "The front desk handles visitors and parcels, not leaks.",
  } },
  { id: "maintenance", es: "Mantenimiento", en: "Maintenance" },
  { id: "admin", es: "Administración", en: "Management", hint: {
    es: "Administración aprueba gastos, pero no envía al técnico.",
    en: "Management approves costs but doesn’t send the technician.",
  } },
  { id: "cleaning", es: "Aseo", en: "Housekeeping", hint: {
    es: "Aseo seca el piso, pero la tubería sigue goteando.",
    en: "Housekeeping can mop up, but the pipe keeps dripping.",
  } },
]

const nodes = [
  { es: "Residente", en: "Resident", tech: "Flutter" },
  { es: "API", en: "API", tech: "Go" },
  { es: "Cola", en: "Queue", tech: "RabbitMQ" },
  { es: "Personal", en: "Staff", tech: "Flutter" },
]

function Building({ fixed }: { fixed: boolean }) {
  return (
    <svg className={styles.building} viewBox="0 0 48 42" aria-hidden="true" shapeRendering="crispEdges">
      <path d="M2 4h44v3H2z" fill="#ce6338" />
      <path d="M3 3h42v1H3zM2 7h44v1H2z" fill="#9c4325" />
      <path d="M4 8h40v31H4z" fill="#ffce73" />
      <path d="M4 22h40v1H4zM4 38h40v1H4z" fill="#e9a94e" />
      <g fill="#0b2231">
        <path d="M8 10h6v8H8zM20 10h6v8h-6zM32 10h6v8h-6zM8 25h6v8H8zM32 25h6v8h-6z" />
        <path d="M21 28h6v11h-6zM22 27h4v1h-4z" />
      </g>
      <g fill="#00766c">
        <path d="M7 10h1v8H7zM14 10h1v8h-1zM19 10h1v8h-1zM26 10h1v8h-1zM31 10h1v8h-1zM38 10h1v8h-1z" />
        <path d="M7 25h1v8H7zM14 25h1v8h-1zM31 25h1v8h-1zM38 25h1v8h-1z" />
        <path d="M6 18h34v1H6zM6 21h34v1H6z" />
        <path d="M6 19h1v2H6zM9 19h1v2H9zM12 19h1v2h-1zM15 19h1v2h-1zM18 19h1v2h-1zM21 19h1v2h-1zM24 19h1v2h-1zM27 19h1v2h-1zM30 19h1v2h-1zM33 19h1v2h-1zM36 19h1v2h-1zM39 19h1v2h-1z" />
      </g>
      <path d="M24 31h1v1h-1z" fill="#ffda90" />
      <g fill="#e0588a">
        <path d="M5 8h3v1H5zM4 9h3v2H4zM5 11h2v2H5zM8 9h1v1H8zM4 14h1v2H4z" />
      </g>
      <path d="M6 9h1v1H6zM5 12h1v1H5z" fill="#7fbf6a" />
      <path d="M41 8h2v31h-2z" fill="#8aa9ad" />
      <path d="M41 8h1v31h-1z" fill="#b9d0d2" />
      <path d="M17 1h2v3h-2zM16 0h4v1h-4z" fill="#fff4d9" />
      {fixed ? (
        <>
          <path d="M40 19h4v3h-4z" fill="#ffda90" />
          <path d="M40 19h4v1h-4z" fill="#fff4d9" />
          <g className={styles.spark} fill="#fff4d9">
            <path d="M45 15h1v3h-1zM44 16h3v1h-3z" />
          </g>
        </>
      ) : (
        <>
          <path d="M40 20h1v1h-1z" fill="#0b2231" />
          <g fill="#4fb6e8">
            <path className={styles.drop} d="M39 22h1v2h-1z" />
            <path className={styles.drop} d="M39 27h1v2h-1z" />
            <path className={styles.drop} d="M39 32h1v2h-1z" />
            <path d="M36 38h6v1h-6z" />
          </g>
          <path className={styles.alert} d="M33 3h3v4h-3zM34 8h1v1h-1z" fill="#ce6338" />
        </>
      )}
    </svg>
  )
}

export function Residence({ onComplete }: { onComplete: () => void }) {
  const { language } = useLanguage()
  const es = language === "es"
  const [stage, setStage] = useState<Stage>("report")
  const [step, setStep] = useState(0)
  const [wrong, setWrong] = useState<Team[]>([])
  const [hint, setHint] = useState<Team | null>(null)
  const completed = useRef(false)
  const restarted = useRef(false)
  const timers = useRef<number[]>([])
  const action = useRef<HTMLButtonElement>(null)
  const firstTeam = useRef<HTMLButtonElement>(null)

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  useEffect(() => {
    if (stage === "report") {
      if (restarted.current) firstTeam.current?.focus()
    } else {
      action.current?.focus()
    }
  }, [stage])

  function choose(team: Team) {
    if (team !== "maintenance") {
      setHint(team)
      setWrong((list) => (list.includes(team) ? list : [...list, team]))
      return
    }
    setHint(null)
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      setStep(nodes.length)
      setStage("queued")
      return
    }
    setStep(1)
    setStage("sending")
    timers.current = [2, 3, 4].map((next) => window.setTimeout(() => {
      setStep(next)
      if (next === nodes.length) setStage("queued")
    }, hop * (next - 1)))
  }

  function advance() {
    if (stage === "queued") {
      setStage("resolved")
      if (!completed.current) {
        completed.current = true
        onComplete()
      }
    } else if (stage === "resolved") {
      timers.current.forEach((id) => window.clearTimeout(id))
      restarted.current = true
      setWrong([])
      setHint(null)
      setStep(0)
      setStage("report")
    }
  }

  const label = (team: Team) => teams.find((item) => item.id === team)!
  const hintText = hint ? label(hint).hint![language] : ""
  const status = stage === "report"
    ? (hint ? `${hintText} ${es ? "Prueba con otro equipo." : "Try another team."}` : "")
    : stage === "sending"
      ? (es ? `Solicitud ${ticket} en camino a Mantenimiento.` : `Request ${ticket} on its way to Maintenance.`)
      : stage === "queued"
        ? (es ? `Llegó a la app del personal: Mantenimiento, apto 201.` : `It reached the staff app: Maintenance, unit 201.`)
        : (es ? `Fuga resuelta. ${ticket} cerrada y residente notificado.` : `Leak fixed. ${ticket} closed and resident notified.`)

  return (
    <div className={styles.residence} lang={language} data-stage={stage} data-testid="residence">
      <p className={styles.notice}>
        {es ? "Simulación ficticia, sin datos reales ni conexión externa." : "Fictional simulation. No real data or external calls."}
      </p>

      <div className={styles.card}>
        <div className={styles.scene}>
          <Building fixed={stage === "resolved"} />
          <div className={styles.report}>
            <span>Getsemaní · Calle del Guerrero</span>
            <strong>{es ? "Casa Añil · Apto 201" : "Casa Añil · Unit 201"}</strong>
            <span className={styles.issue}>
              {stage === "resolved"
                ? (es ? "Tubería reparada. Ya no gotea." : "Pipe repaired. No more dripping.")
                : (es ? "Fuga: gotea agua bajo el baño del balcón." : "Leak: water drips below the balcony bathroom.")}
            </span>
          </div>
        </div>

        <div className={styles.body}>
          {stage === "report" ? (
            <fieldset className={styles.teams}>
              <legend>{es ? "¿A qué equipo del edificio envías el reporte?" : "Which building team gets the report?"}</legend>
              <div className={styles.grid}>
                {teams.map((team, index) => {
                  const missed = wrong.includes(team.id)
                  return (
                    <button
                      key={team.id}
                      ref={index === 0 ? firstTeam : undefined}
                      type="button"
                      data-testid={`residence-team-${team.id}`}
                      data-wrong={missed || undefined}
                      aria-describedby={hint === team.id ? "residence-feedback" : undefined}
                      onClick={() => choose(team.id)}
                    >
                      {missed && <span aria-hidden="true">✕ </span>}
                      {team[language]}
                      {missed && <span className={styles.hidden}>{es ? " (incorrecto)" : " (wrong)"}</span>}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ) : (
            <>
              <ol
                className={styles.flow}
                data-testid="residence-flow"
                aria-label={es ? `Recorrido de la solicitud ${ticket}` : `Path of request ${ticket}`}
                style={{ "--progress": Math.max(0, step - 1) / (nodes.length - 1) } as CSSProperties}
              >
                {nodes.map((node, index) => {
                  const state = index < step - 1 || step === nodes.length ? "done" : index === step - 1 ? "active" : "idle"
                  return (
                    <li key={node.tech + index} data-state={state} data-testid={`residence-step-${index}`}
                      aria-current={state === "active" ? "step" : undefined}>
                      <i aria-hidden="true" />
                      <strong>{node[language]}</strong>
                      <span>{node.tech}</span>
                      {state === "idle" && <span className={styles.hidden}>{es ? " pendiente" : " pending"}</span>}
                    </li>
                  )
                })}
              </ol>
              <p className={styles.ticket} data-testid="residence-ticket">
                <b>{ticket}</b>
                <span>{es ? "Mantenimiento · Prioridad alta" : "Maintenance · High priority"}</span>
                <em data-done={stage === "resolved" || undefined}>
                  {stage === "resolved" ? (es ? "✓ Resuelta" : "✓ Resolved") : stage === "queued" ? (es ? "Asignada" : "Assigned") : (es ? "Enviando" : "Sending")}
                </em>
              </p>
            </>
          )}
          <p id="residence-feedback" className={styles.feedback} role="status" aria-atomic="true"
            data-testid="residence-feedback" data-error={(stage === "report" && hint) || undefined}>
            {status}
          </p>
        </div>
      </div>

      {stage !== "report" && (
        <button
          ref={action}
          type="button"
          className={styles.action}
          data-testid="residence-action"
          aria-disabled={stage === "sending" || undefined}
          onClick={advance}
        >
          {stage === "sending" ? (es ? "Enviando solicitud…" : "Sending request…")
            : stage === "queued" ? (es ? "Resolver como personal" : "Resolve as staff")
            : (es ? "Reportar otra vez" : "Report again")}
        </button>
      )}

      <p className={styles.about}>
        <a href={ihabitar.url} target="_blank" rel="noopener noreferrer" data-testid="residence-link">
          {ihabitar.name} <span aria-hidden="true">↗</span>
          <span className={styles.hidden}>{es ? " (abre en otra pestaña)" : " (opens in a new tab)"}</span>
        </a>{" "}
        {es ? "Web en Next.js, backend en Go con PostgreSQL, Redis y RabbitMQ, y apps Flutter para residentes y personal."
          : "Next.js web, a Go backend with PostgreSQL, Redis and RabbitMQ, and Flutter apps for residents and staff."}
      </p>
    </div>
  )
}
