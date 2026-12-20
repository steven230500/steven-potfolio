import { useState } from "react"
import dynamic from "next/dynamic"
import { BookOpen, Check, ChevronDown, Compass, DoorOpen, Flame, Gem, Medal } from "lucide-react"
import { buildings, type Building } from "@/lib/harbor/progress"
import { useLanguage } from "@/lib/language-context"
import styles from "./exploration.module.css"

const Interior = dynamic(() => import("./interior").then(module => module.Interior), {
  loading: () => <progress aria-label="Interior" />,
})

export function Room({ place, found, onFind }: { place: Building; found: boolean; onFind: () => void }) {
  const { language } = useLanguage()
  const es = language === "es"
  const [opened, setOpened] = useState(false)
  return (
    <details className={styles.fold} data-room={place} onToggle={event => setOpened(event.currentTarget.open)}>
      <summary>
        <DoorOpen aria-hidden size={19} />
        <span>{es ? "Explorar el interior" : "Explore inside"}</span>
        {found && <Check role="img" aria-label={es ? "Secreto hallado" : "Secret found"} size={18} />}
        <ChevronDown aria-hidden size={17} />
      </summary>
      {opened && <Interior place={place} found={found} onFind={onFind} />}
      <p role="status">{found && (es ? "Secreto guardado en el diario." : "Secret saved in your journal.")}</p>
    </details>
  )
}

type HonorsProps = {
  discoveries: Building[]
  completed: number
  legends: number
  beacon: boolean
  visit: (place: Building) => void
}

export function Honors({ discoveries, completed, legends, beacon, visit }: HonorsProps) {
  const { language } = useLanguage()
  const es = language === "es"
  const names = { agency: es ? "Agencia" : "Agency", residence: es ? "Casa Añil" : "Indigo House", projection: "La Trinidad" }
  const compass = discoveries.length === buildings.length
  const honors = [
    { Icon: Medal, title: es ? "Siete sellos" : "Seven stamps", count: completed, total: 7 },
    { Icon: BookOpen, title: es ? "Cronista" : "Story keeper", count: legends, total: 4 },
    { Icon: Compass, title: es ? "Brújula dorada" : "Golden compass", count: discoveries.length, total: buildings.length },
    { Icon: Flame, title: es ? "Guardián del faro" : "Lightkeeper", count: Number(beacon), total: 1 },
  ]
  return (
    <details className={styles.fold} data-honors>
      <summary>
        <Medal aria-hidden size={20} />
        <span>{es ? "Logros y secretos" : "Awards and secrets"}</span>
        {honors.filter(item => item.count === item.total).length}/{honors.length}
        <ChevronDown aria-hidden size={17} />
      </summary>
      <ul className={styles.medals}>
        {honors.map(({ Icon, title, count, total }) => (
          <li key={title} data-earned={count === total}>
            <Icon aria-hidden size={22} />
            <span>{title}</span>
            {count}/{total}
          </li>
        ))}
      </ul>
      <p>{compass
        ? (es ? "¡Brújula dorada obtenida! Busca su destello en el botón del mapa." : "Golden compass earned! Look for its glow on the map button.")
        : (es ? "Entra en cada edificio y elige «Explorar el interior». Encuentra los tres secretos para ganar la brújula dorada." : "Enter each building and choose “Explore inside”. Find all three secrets to earn the golden compass.")}</p>
      <div className={styles.destinations}>
        {buildings.map(place => <button key={place} type="button" onClick={() => visit(place)}>
          {discoveries.includes(place)
            ? <Check role="img" aria-label={es ? "Hallado" : "Found"} size={16} />
            : <Gem aria-hidden size={16} />}
          {names[place]}
        </button>)}
      </div>
    </details>
  )
}
