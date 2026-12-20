"use client"

import { useRef, useState, type FormEvent } from "react"
import { flushSync } from "react-dom"
import { Anchor, Castle, Check, KeyRound, Star, Wind } from "lucide-react"
import { contact } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { CHAPTERS, type ChapterId } from "./section"
import styles from "./beacon-quest.module.css"

const challenges = {
  work: {
    es: ["Un barco sale hacia las islas. ¿Con qué proyecto reservas tu pasadía?", "Busca el proyecto de Cartagena que genera un QR de abordaje."],
    en: ["A boat leaves for the islands. Which project books your day trip?", "Find the Cartagena project that issues boarding QR codes."],
    options: ["iHabitar", "Reserday", "Introduce"], answer: "Reserday",
  },
  experience: {
    es: ["El archivo perdió una página. ¿En qué equipo trabajé en EduCancer?", "El nombre de la fundación tiene cuatro letras."],
    en: ["A page is missing from the archives. Where did I work on EduCancer?", "The foundation’s name has four letters."],
    options: ["FALP", "Tul", "DD360"], answer: "FALP",
  },
  stack: {
    es: ["El archivo necesita una app móvil. ¿Qué herramienta de mi equipo usa Dart?", "Busca la primera tecnología de la sección de apps móviles."],
    en: ["The archive needs a mobile app. Which tool in my kit uses Dart?", "Look for the first tool in the mobile apps section."],
    options: ["Caddy", "NestJS", "Flutter"], answer: "Flutter",
  },
  about: {
    es: ["Orienta el telescopio hacia mi ciudad. ¿Dónde empieza esta historia?", "Es una ciudad amurallada del Caribe colombiano."],
    en: ["Point the telescope at my city. Where does this story begin?", "It’s a walled city on Colombia’s Caribbean coast."],
    options: ["Bogotá", "Cartagena", "Medellín"], answer: "Cartagena",
  },
  contact: {
    es: ["El cofre del muelle pide los últimos cuatro dígitos de mi teléfono. ¿Cuál es la clave?", "Abre Contacto y mira el número junto a «Llamar». No hace falta llamar."],
    en: ["The pier chest needs the last four digits of my phone number. What’s the code?", "Open Contact and look beside “Call”. No need to call."],
    options: [], answer: contact.phoneDisplay.replace(/\D/g, "").slice(-4),
  },
}

const emblems = { work: Anchor, experience: Castle, stack: Wind, about: Star, contact: KeyRound }

type QuestProps = {
  destination: ChapterId
  seals: ChapterId[]
  save: (seals: ChapterId[]) => void
  select: (index: number) => void
  play: (cue: "seal" | "victory" | "back") => void
}

export function BeaconQuest({ destination, seals, save, select, play }: QuestProps) {
  const { language, t } = useLanguage()
  const spanish = language === "es"
  const [miss, setMiss] = useState("")
  const [resetting, setResetting] = useState(false)
  const quest = useRef<HTMLDivElement>(null)
  const challenge = challenges[destination]
  const [question, hint] = challenge[language]
  const earned = seals.includes(destination)
  const complete = seals.length === CHAPTERS.length

  function answer(value: string) {
    if (earned) return
    if (value !== challenge.answer) {
      setMiss(value)
      play("back")
      return
    }
    play(seals.length === CHAPTERS.length - 1 ? "victory" : "seal")
    flushSync(() => save([...seals, destination]))
    quest.current?.querySelector("button")?.focus()
  }

  function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    answer(String(new FormData(event.currentTarget).get("code")))
  }

  function nextChallenge() {
    const start = CHAPTERS.indexOf(destination)
    const next = [...CHAPTERS.slice(start + 1), ...CHAPTERS.slice(0, start)].find(id => !seals.includes(id))
    if (!next) return
    const index = CHAPTERS.indexOf(next)
    select(index)
  }

  function changeResetStep(update: () => void) {
    flushSync(update)
    quest.current?.querySelector("button")?.focus()
  }

  function reset() {
    setResetting(false)
    setMiss("")
    save([])
    select(0)
  }

  return (
    <div className={styles.quest} ref={quest} data-quest="beacon">
      <div className={styles.seals} aria-label={spanish ? "Sellos" : "Seals"} role="group">
        {CHAPTERS.map(id => {
          const Icon = emblems[id]
          const found = seals.includes(id)
          return <span key={id} data-found={found} role="img" aria-label={`${t.nav[id]}: ${found ? (spanish ? "obtenido" : "earned") : (spanish ? "pendiente" : "missing")}`}><Icon size={17} /></span>
        })}
      </div>
      <div role="status" className={styles.goal}>
        {complete ? (spanish ? "¡Cuaderno completo!" : "Notebook complete!") : (
          <>{spanish ? "Completa el cuaderno" : "Complete the notebook"} · {seals.length}/{CHAPTERS.length}</>
        )}
      </div>
      {complete ? (
        <>
          <p>{spanish ? "Has descubierto los cinco capítulos de mi historia." : "You’ve discovered all five chapters of my story."}</p>
          {resetting ? (
            <div className={styles.choices}>
              <button type="button" onClick={() => changeResetStep(() => setResetting(false))}>{spanish ? "Cancelar" : "Cancel"}</button>
              <button type="button" onClick={() => changeResetStep(reset)}>{spanish ? "Borrar retos del cuaderno" : "Clear notebook challenges"}</button>
            </div>
          ) : (
            <div className={styles.choices}>
              <button type="button" onClick={() => changeResetStep(() => setResetting(true))}>{spanish ? "Reiniciar" : "Replay"}</button>
            </div>
          )}
        </>
      ) : earned ? (
        <button type="button" onClick={nextChallenge}><Check size={18} />{spanish ? "Siguiente reto" : "Next challenge"}</button>
      ) : (
        <>
          <p id="quest-question">{question}</p>
          {destination === "contact" ? (
            <form className={styles.choices} onSubmit={unlock}>
              <input aria-labelledby="quest-question" name="code" inputMode="numeric" autoComplete="off" required pattern="[0-9]{4}" maxLength={4} placeholder="••••" />
              <button type="submit">{spanish ? "Abrir" : "Unlock"}</button>
            </form>
          ) : (
            <div className={styles.choices} role="group" aria-labelledby="quest-question">
              {challenge.options.map((option, index) => (
                <button type="button" key={option} data-miss={miss === option} data-choice={index + 1}
                  aria-keyshortcuts={String(index + 1)} onClick={() => answer(option)}>
                  <kbd aria-hidden="true">{index + 1}</kbd>{option}
                </button>
              ))}
            </div>
          )}
          <p role="status" className={styles.clue}>{miss && `${spanish ? "Pista" : "Hint"}: ${hint}`}</p>
        </>
      )}
    </div>
  )
}
