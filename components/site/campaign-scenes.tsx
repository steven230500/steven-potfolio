"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"
import { ArrowLeft, BookOpen, Grid2X2, MessageCircle, UserRound } from "lucide-react"
import { projects, stackLines } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./campaign-scenes.module.css"

const TacticsBoard = dynamic(() => import("./tactics-board").then(module => module.TacticsBoard), {
  loading: () => <progress aria-label="Táctica / Tactics" />,
})

const actions = [
  ["story", BookOpen, "Prólogo", "Prologue"],
  ["talk", MessageCircle, "Hablar", "Talk"],
  ["sheet", UserRound, "Ficha", "Profile"],
  ["tactics", Grid2X2, "Táctica", "Tactics"],
] as const

export type Scene = typeof actions[number][0]

const crew = ["Steven Patiño", "Mauro", "Tomás"]
const encounters = [
  { face: 2, es: ["La lancha está lista, pero el capitán ya no acepta listas de papel.", "Busca en Proyectos el pasadía que te deja subir con un código QR."], en: ["The boat is ready, but the captain no longer takes paper lists.", "Look in Projects for the day trip that lets you board with a QR code."] },
  { face: 1, es: ["Encontré el registro de EduCancer. La humedad borró el nombre del equipo.", "En Experiencia, busca la fundación chilena. Su nombre cabe en cuatro letras."], en: ["I found the EduCancer record. The damp erased the team’s name.", "Look for the Chilean foundation in Experience. Its name fits in four letters."] },
  { face: 0, es: ["Desde este molino vigilo dos costas: Android y iOS. No necesito dos planos distintos.", "En mi equipo hay una herramienta para crear apps con Dart. Mira la primera línea de tecnologías."], en: ["From this mill I watch two shores: Android and iOS. I don’t need two blueprints.", "My kit has a tool for building apps with Dart. Check the first line of my stack."] },
  { face: 1, es: ["El cuaderno de Steven empieza en 2018. Desde aquí aún se distinguen las murallas de su ciudad.", "En Sobre mí encontrarás su puerto de origen, en el Caribe colombiano."], en: ["Steven’s journal begins in 2018. You can still see his city walls from here.", "About reveals his home port on Colombia’s Caribbean coast."] },
  { face: 2, es: ["Has llegado al faro. El viejo mecanismo tiene cuatro ruedas numeradas.", "Lee el teléfono de Contacto de izquierda a derecha. Solo importan las últimas cuatro cifras."], en: ["You’ve reached the lighthouse. The old lock has four numbered wheels.", "Read the phone number in Contact from left to right. Only the last four digits matter."] },
]

export function SceneMenu({ selected, open }: { selected: number; open: (scene: Scene, button: HTMLButtonElement) => void }) {
  const { language } = useLanguage()
  return <div className={styles.menu}>
    {actions.map(([scene, Icon, es, en]) => <button type="button" key={scene} data-scene={scene}
      onClick={event => open(scene, event.currentTarget)}>
      {scene === "talk" ? <Portrait face={encounters[selected].face} /> : <Icon size={19} aria-hidden />}
      {language === "es" ? es : en}
    </button>)}
  </div>
}

function Portrait({ face }: { face: number }) {
  return <span className={styles.face} aria-hidden style={{ backgroundPosition: `${face * 50}% center` }} />
}

const key = "bay.tactics.v1"
let sessionProgress: string[] | null = null

function restore() {
  if (sessionProgress) return sessionProgress
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "[]")
    if (Array.isArray(saved)) return projects.map(project => project.domain).filter(domain => saved.includes(domain))
  } catch {}
  return []
}

type SceneProps = {
  scene: Scene
  selected: number
  seals: number
  back: () => void
  play: (cue: "select" | "back" | "seal" | "victory") => void
}

export function CampaignScene({ scene, selected, seals, back, play }: SceneProps) {
  const { language } = useLanguage()
  const es = language === "es"
  const [hint, setHint] = useState(false)
  const [solved, setSolved] = useState(restore)
  const mission = useRef<HTMLSelectElement>(null)
  const [index, setIndex] = useState(() => Math.max(0, projects.findIndex(project => !solved.includes(project.domain))))
  const project = projects[index]
  const encounter = encounters[selected]
  const title = actions.find(action => action[0] === scene)!
  const done = solved.includes(project.domain)

  function solve() {
    if (done) return
    const result = [...solved, project.domain]
    setSolved(result)
    play(result.length === projects.length ? "victory" : "seal")
    try {
      localStorage.setItem(key, JSON.stringify(result))
      sessionProgress = null
    } catch {
      sessionProgress = result
    }
  }

  return <div className={styles.scene}>
    <header>
      <button type="button" autoFocus onClick={back}><ArrowLeft size={18} aria-hidden />{es ? "Mapa" : "Map"}</button>
      <h2 id="scene-title">{title[es ? 2 : 3]}</h2>
    </header>
    {scene === "story" && <div className={styles.story}>
      <div>
        <h3>{es ? "La última luz de la bahía" : "The last light of the bay"}</h3>
        <p>{es ? "Al caer la tarde, el faro se apagó. Cinco islas guardan los sellos que pueden encenderlo. Las pistas están en el diario de Steven." : "At dusk the beacon went dark. Five islands guard the seals that can rekindle it. Look for clues in Steven’s journal."}</p>
        <button type="button" onClick={back}>{es ? "Volver a la bahía" : "Return to the bay"}</button>
      </div>
    </div>}
    {scene === "talk" && <div className={styles.encounter}>
      <Portrait face={encounter.face} />
      <div>
        <h3>{crew[encounter.face]}</h3>
        <p aria-live="polite"><span key={String(hint)} className={styles.reveal}>{encounter[language][Number(hint)]}</span></p>
        <button type="button" onClick={() => { setHint(!hint); play("select") }}>
          {hint ? (es ? "Repetir saludo" : "Repeat greeting") : (es ? "Pedir una pista" : "Ask for a clue")}
        </button>
      </div>
    </div>}
    {scene === "sheet" && <div className={styles.sheet}>
      <div><Portrait face={0} /><h3>Steven Patiño</h3>
        <p>{es ? "Arquitecto de sistemas" : "Systems architect"}</p>
        <p>Cartagena · {es ? "Desde" : "Since"} 2018</p>
      </div>
      <div><h3>{es ? "Equipo y habilidades" : "Equipment & skills"}</h3>
        {stackLines.map(line => <p key={line.items[0]}><strong>{line.lead[language]}</strong> {line.items.join(" · ")}</p>)}
        <p className={styles.gold}>{seals}/5 {es ? "sellos" : "seals"} · {solved.length}/{projects.length} {es ? "misiones" : "missions"}</p>
      </div>
    </div>}
    {scene === "tactics" && <div className={styles.tactics}>
      <select ref={mission} aria-label={es ? "Misión" : "Mission"} value={index} onChange={event => { setIndex(Number(event.target.value)); play("select") }}>
        {projects.map((item, position) => <option key={item.domain} value={position}>{solved.includes(item.domain) ? "✓ " : ""}{position + 1}. {item.name}</option>)}
      </select>
      <span role="status" className={styles.gold}>{solved.length}/{projects.length} {solved.length === projects.length ? (es ? "· Bahía conectada" : "· Bay connected") : done ? "✓" : ""}</span>
      <TacticsBoard key={index} projectIndex={index} onSolved={solve} play={play} />
      {done && solved.length < projects.length && <button type="button" onClick={() => {
        setIndex(projects.findIndex(item => !solved.includes(item.domain)))
        play("select")
        mission.current?.focus()
        mission.current?.closest("dialog")?.scrollTo(0, 0)
      }}>{es ? "Siguiente misión" : "Next mission"}</button>}
    </div>}
  </div>
}
