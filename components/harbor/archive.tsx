"use client"

import { useRef, useState } from "react"
import { projects } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./archive.module.css"

const names = { calendar: "Casa Vida", clinic: "Reformar IPS", privacy: "Grupo La Fe" }
type ArchiveProps = { project: keyof typeof names; onComplete: () => void }

function Library() {
  return (
    <svg className={styles.library} viewBox="0 0 128 30" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#332033" d="M0 0h128v30H0z" />
      <path fill="#66404a" d="M40 0h48v26H40z" />
      <path fill="#34253a" d="M50 23V9h2V6h3V3h4V1h10v2h4v3h3v3h2v14z" />
      <path fill="#64b7b9" d="M54 21V10h2V7h3V5h10v2h3v3h2v11z" />
      <path fill="#ffcc76" d="M54 14h20v7H54z" />
      <path fill="#fff4c0" d="M64 10h4v1h1v4h-1v1h-4v-1h-1v-4h1z" />
      <path fill="#38757d" d="M54 16h4v2h10v-1h3v-3h3v7H54z" />
      <path fill="#392438" d="M62 4h2v17h-2zM53 11h22v1H53z" />
      {[0, 88].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill="#965337" d="M0 0h40v3H0zM0 0h3v30H0zM37 0h3v30h-3z" />
          {[0, 13].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path fill="#bf6846" d="M5 5h3v8H5zM22 6h4v7h-4zM0 13h40v2H0z" />
              <path fill="#479892" d="M9 4h4v9H9zM16 6h2v7h-2zM29 5h3v8h-3z" />
              <path fill="#ffc773" d="M5 7h3v1H5zM9 10h4v1H9zM19 4h2v9h-2zM33 7h3v6h-3z" />
            </g>
          ))}
        </g>
      ))}
      <path fill="#ac6037" d="M41 24h46v6H41z" />
      <path fill="#ffb04d" d="M41 24h46v1H41zM47 14h1v-2h1v3h1v3h-4v-3h1z" />
      <path fill="#fff3be" d="M47 18h3v6h-3zM55 20h7v1h2v3h-9zM65 21h2v-1h7v4h-9z" />
      <path fill="#753937" d="M56 21h5v1h-5zM68 21h5v1h-5zM43 27h42v3H43z" />
    </svg>
  )
}

export function Archive(props: ArchiveProps) {
  return <Mission key={props.project} {...props} />
}

function Mission({ project, onComplete }: ArchiveProps) {
  const { language } = useLanguage()
  const es = language === "es"
  const site = projects.find(({ name }) => name === names[project])!
  const [role, setRole] = useState("")
  const [slot, setSlot] = useState("")
  const [route, setRoute] = useState<string[]>([])
  const [hidden, setHidden] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const earned = useRef(false)
  const calendar = project === "calendar"
  const clinic = project === "clinic"
  const steps = {
    php: es ? "Proxy PHP" : "PHP proxy",
    api: es ? "API de citas" : "Appointments API",
    web: es ? "Sitio web" : "Website",
  }
  const fields = {
    time: es ? "Reunión · 18:00" : "Meeting · 18:00",
    photo: es ? "Foto del grupo" : "Group photo",
    names: es ? "Lista de asistentes" : "Attendance list",
  }
  const valid = calendar
    ? role === "pastor" && slot === "10:00"
    : clinic
      ? route.join("/") === "web/php/api"
      : hidden.includes("photo") && hidden.includes("names") && !hidden.includes("time")
  const done = checked && valid

  function submit() {
    if (done) {
      setRole("")
      setSlot("")
      setRoute([])
      setHidden([])
      setChecked(false)
      return
    }
    setChecked(true)
    if (valid && !earned.current) {
      earned.current = true
      onComplete()
    }
  }

  const copy = calendar ? {
    goal: es ? "Reserva la primera cita libre del pastor a partir de las 09:00." : "Book the pastor’s first free slot from 09:00 onward.",
    action: es ? "Reservar cita" : "Book appointment",
    hint: es ? "Elige Pastor. Las 09:00 ya están ocupadas." : "Choose Pastor. The 09:00 slot is taken.",
    result: es ? "Cita simulada con el pastor a las 10:00. Casa Vida integra roles y calendario en su panel." : "Mock appointment with the pastor at 10:00. Casa Vida combines roles and scheduling in its admin panel.",
  } : clinic ? {
    goal: es ? "Traza la ruta de una solicitud web de cita. El token debe quedarse en el servidor PHP." : "Trace a web appointment request. Keep the token on the PHP server.",
    action: es ? "Probar conexión" : "Test connection",
    hint: es ? "Quita los pasos fuera de orden. El proxy debe ir entre la web y la API." : "Remove misplaced steps. The proxy goes between the site and the API.",
    result: es ? "Conexión simulada lista. En Reformar IPS, un proxy PHP guarda el token de citas en el servidor." : "Simulated connection complete. At Reformar IPS, a PHP proxy keeps the appointment token on the server.",
  } : {
    goal: es ? "Tacha lo que pueda identificar a quienes asisten. Conserva la hora en el aviso." : "Cross out anything that could identify attendees. Keep the meeting time in the notice.",
    action: es ? "Simular publicación" : "Simulate publication",
    hint: es ? "Deja visible solo la hora de la reunión." : "Leave only the meeting time visible.",
    result: es ? "Aviso simulado sin identidades. Grupo La Fe protege el anonimato al evitar fotos de asistentes reales." : "Mock notice with no identities. Grupo La Fe protects anonymity by avoiding photos of actual attendees.",
  }

  return (
    <div className={styles.archive} lang={language} data-archive={project}>
      <Library />
      <div className={styles.paper}>
        <small>{es ? "Simulación local sin datos personales" : "Local simulation without personal data"}</small>
        {calendar ? (
          <>
            <p>{copy.goal}</p>
            <div className={styles.row} role="group" aria-label={es ? "Rol" : "Role"}>
              {Object.entries({ admin: "Admin", pastor: "Pastor", servant: es ? "Servidor" : "Servant" }).map(([id, label]) => (
                <button key={id} type="button" disabled={done} aria-pressed={role === id}
                  onClick={() => { setRole(id); setChecked(false) }}>{label}</button>
              ))}
            </div>
            <div className={styles.row} role="group" aria-label={es ? "Hora" : "Time"}>
              {["09:00", "10:00", "11:00"].map((time) => (
                <button key={time} type="button" className={time === "09:00" ? styles.busy : undefined} disabled={done || time === "09:00"} aria-pressed={slot === time}
                  onClick={() => { setSlot(time); setChecked(false) }}>{time}</button>
              ))}
            </div>
          </>
        ) : clinic ? (
          <>
            <p>{copy.goal}</p>
            <div className={styles.row}>
              {Object.entries(steps).map(([id, label]) => (
                <button key={id} type="button" disabled={done} aria-pressed={route.includes(id)}
                  onClick={() => {
                    setRoute(route.includes(id) ? route.filter(step => step !== id) : [...route, id])
                    setChecked(false)
                  }}>{label}</button>
              ))}
            </div>
            <strong aria-live="polite">
              {route.length ? route.map(id => steps[id as keyof typeof steps]).join(" → ")
                : es ? "Elige los tres pasos en orden." : "Select all three steps in order."}
            </strong>
          </>
        ) : (
          <>
            <p>{copy.goal}</p>
            {Object.entries(fields).map(([id, label]) => (
              <button key={id} type="button" className={styles.field} disabled={done} aria-pressed={hidden.includes(id)}
                onClick={() => {
                  setHidden(hidden.includes(id) ? hidden.filter(field => field !== id) : [...hidden, id])
                  setChecked(false)
                }}>
                <span aria-hidden="true">{hidden.includes(id) ? "×" : "□"}</span> {label}
              </button>
            ))}
          </>
        )}
        <p role="status" data-complete={done}>{checked && (done ? copy.result : copy.hint)}</p>
        <button type="button" className={styles.action} onClick={submit}>
          {done ? (es ? "Repetir" : "Replay") : copy.action}
        </button>
        <a href={site.url} target="_blank" rel="noopener noreferrer">
          {es ? "Visitar" : "Visit"} {site.name} ↗
        </a>
      </div>
    </div>
  )
}
