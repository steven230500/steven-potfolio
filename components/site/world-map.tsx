"use client"

import { useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react"
import { flushSync } from "react-dom"
import { ArrowRight, Check, ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react"
import { CampaignScene, SceneMenu, type Scene } from "./campaign-scenes"
import { LivingBay } from "./living-bay"
import { useLanguage } from "@/lib/language-context"
import { withViewTransition } from "@/lib/view-transition"
import { CHAPTERS, roman, type ChapterId } from "./section"
import { BeaconQuest } from "./beacon-quest"
import { Traveler } from "./traveler"
import styles from "./world-map.module.css"

const locations = {
  work: { x: 15, y: 76, es: "Puerto de los Oficios", en: "Artisans’ Harbor" },
  experience: { x: 54, y: 51, es: "Ciudadela del Tiempo", en: "Citadel of Time" },
  stack: { x: 20, y: 32, es: "Molino de los Vientos", en: "Windmill Heights" },
  about: { x: 77, y: 24, es: "Observatorio del Norte", en: "Northern Observatory" },
  contact: { x: 73, y: 76, es: "Faro de la Bahía", en: "Bay Lighthouse" },
}

type MapProps = {
  dialog: RefObject<HTMLDialogElement | null>
  selected: number
  select: (index: number) => void
  play: (cue: "select" | "back" | "confirm" | "victory" | "seal") => void
  seals: ChapterId[]
  save: (seals: ChapterId[]) => void
  onClose: () => void
  music: ReactNode
}

export function WorldMap({ dialog, selected, select, play, onClose, music, seals, save }: MapProps) {
  const { language, t } = useLanguage()
  const spanish = language === "es"
  const destination = CHAPTERS[selected]
  const place = locations[destination]
  const travel = useRef<HTMLAnchorElement>(null)
  const [daylight, setDaylight] = useState(false)
  const [paused, setPaused] = useState(false)
  const [scene, setScene] = useState<Scene | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const pauseLabel = spanish ? "Pausar ambiente" : "Pause scenery"

  function back() {
    play("back")
    flushSync(() => setScene(null))
    opener.current?.focus()
  }
  const night = seals.length === CHAPTERS.length && !daylight

  function move(step: number) {
    select((selected + step + CHAPTERS.length) % CHAPTERS.length)
  }

  function navigate(event: KeyboardEvent<HTMLDialogElement>) {
    if (scene) {
      if (event.key === "Escape" && !event.nativeEvent.isComposing) {
        event.preventDefault()
        if (!event.repeat) back()
      }
      return
    }
    if (event.key === "Escape" && event.repeat) event.preventDefault()
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.target instanceof HTMLInputElement || event.nativeEvent.isComposing) return
    if (/^[1-3]$/.test(event.key) && !event.repeat) {
      dialog.current?.querySelector<HTMLButtonElement>(`[data-choice="${event.key}"]`)?.click()
      return
    }
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    if (!forward && event.key !== "ArrowLeft" && event.key !== "ArrowUp") return
    event.preventDefault()
    const index = (selected + (forward ? 1 : -1) + CHAPTERS.length) % CHAPTERS.length
    select(index)
    dialog.current?.querySelector<HTMLButtonElement>(`[data-stop="${index}"]`)?.focus()
  }

  function enter(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    play("confirm")
    withViewTransition("vt-journey", () => {
      dialog.current?.close()
      if (window.location.hash !== `#${destination}`) window.location.hash = destination
      const chapter = document.getElementById(destination)
      chapter?.scrollIntoView({ behavior: "instant" })
      chapter?.focus({ preventScroll: true })
    })
  }

  return (
    <dialog id="world-map" ref={dialog} aria-labelledby={scene ? "scene-title" : "map-title"} className={styles.dialog}
      onKeyDown={navigate} onClose={onClose} onCancel={event => {
        if (!scene) return play("back")
        event.preventDefault()
        back()
      }}>
      {scene && <CampaignScene scene={scene} selected={selected} seals={seals.length} back={back} play={play} />}
      <div className={styles.frame} hidden={!!scene}>
        <header className={styles.head}>
          <button type="button" className={styles.pause} aria-pressed={paused} aria-label={pauseLabel} title={pauseLabel}
            onClick={() => setPaused(value => !value)}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
          <h2 id="map-title">{spanish ? "Mapa de la bahía" : "Bay map"}</h2>
          {music}
          <button type="button" aria-label={spanish ? "Cerrar mapa" : "Close map"}
            onClick={() => { dialog.current?.close(); play("back") }}><X /></button>
        </header>
        <div className={styles.islands} data-night={night} role="group" aria-label={spanish ? "Destinos" : "Destinations"}>
          <LivingBay night={night} paused={paused || !!scene} />
          {CHAPTERS.map((id, index) => {
            const point = locations[id]
            return (
              <button key={id} type="button" data-stop={index} aria-pressed={selected === index}
                aria-label={`${roman(index + 1)}. ${t.nav[id]}: ${point[language]}${seals.includes(id) ? (spanish ? ", sello obtenido" : ", seal earned") : ""}`}
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
                onClick={() => select(index)}
                onKeyDown={event => {
                  if (event.key === "Enter" && index === selected) {
                    event.preventDefault()
                    travel.current?.click()
                  }
                }}>
                <span>{seals.includes(id) ? <Check size={18} aria-hidden="true" /> : roman(index + 1)}</span>
              </button>
            )
          })}
          <Traveler stop={selected} />
        </div>
        <div className={styles.panel}>
          <SceneMenu selected={selected} open={(next, button) => {
            opener.current = button
            play("confirm")
            setScene(next)
          }} />
          <div className={styles.picker}>
            <button type="button" aria-label={spanish ? "Destino anterior" : "Previous destination"} onClick={() => move(-1)}><ChevronLeft /></button>
            <div aria-live="polite" aria-atomic="true">
              <p>{place[language]}</p>
              <h3>{roman(selected + 1)}. {t.nav[destination]}</h3>
            </div>
            <button type="button" aria-label={spanish ? "Destino siguiente" : "Next destination"} onClick={() => move(1)}><ChevronRight /></button>
          </div>
          <BeaconQuest key={destination} destination={destination} seals={seals} save={updated => {
            if (!updated.length) setDaylight(false)
            save(updated)
          }} select={select} play={play} night={night} toggleNight={() => setDaylight(value => !value)} />
          <a ref={travel} href={`#${destination}`} onClick={enter}>
            {spanish ? "Abrir capítulo" : "Open chapter"} <ArrowRight size={18} aria-hidden="true" />
          </a>
          <p className={styles.hint}>{spanish ? "Flechas para viajar. Cada capítulo esconde una pista." : "Arrow keys to travel. Each chapter holds a clue."}</p>
        </div>
      </div>
    </dialog>
  )
}
