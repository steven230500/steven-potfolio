"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react"
import { flushSync } from "react-dom"
import { ArrowLeft, ArrowRight, Check, Music, Volume2 } from "lucide-react"
import { chapterDistrict } from "@/lib/harbor/chapters"
import type { District } from "@/lib/harbor/plaza"
import { useCampaignAudio } from "@/hooks/use-campaign-audio"
import { useLanguage } from "@/lib/language-context"
import { BeaconQuest } from "./beacon-quest"
import { CampaignScene, SceneMenu, type Scene } from "./campaign-scenes"
import { CHAPTERS, roman, type ChapterId } from "./section"
import styles from "./chapter-guide.module.css"


type GuideProps = {
  current: District
  seals: ChapterId[]
  save: (next: ChapterId[]) => void
  tactics: string[]
  saveTactics: (next: string[]) => void
  night: boolean
  onVisit: (district: District) => void
  onBack: () => void
}

export function ChapterGuide({ current, seals, save, tactics, saveTactics, night, onVisit, onBack }: GuideProps) {
  const { language, t } = useLanguage()
  const es = language === "es"
  const [selected, setSelected] = useState(() => CHAPTERS.findIndex(id => chapterDistrict[id] === current))
  const [scene, setScene] = useState<Scene | null>(null)
  const guide = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const link = useRef<HTMLAnchorElement>(null)
  const destination = CHAPTERS[selected]
  const names = { pegasos: "Los Pegasos", getsemani: "Getsemaní", sanfelipe: "San Felipe", vault: es ? "Archivo" : "Archive" }
  const district = (id: ChapterId) => names[chapterDistrict[id]]
  const complete = seals.length === CHAPTERS.length
  const { enabled, toggle, play, musicEnabled, toggleMusic } = useCampaignAudio(selected, complete)

  const back = useCallback(() => {
    play("back")
    flushSync(() => setScene(null))
    opener.current?.focus()
  }, [play])

  useEffect(() => {
    guide.current?.querySelector<HTMLButtonElement>('[data-chapter][aria-pressed="true"]')?.focus({ preventScroll: true })
  }, [])

  // The dialog header can also receive focus while a scene is open.
  useEffect(() => {
    const dialog = guide.current?.closest("dialog")
    if (!dialog || !scene) return
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape" || event.isComposing) return
      event.preventDefault()
      if (!event.repeat) back()
    }
    dialog.addEventListener("keydown", escape)
    return () => dialog.removeEventListener("keydown", escape)
  }, [scene, back])

  function select(index: number) {
    play("select")
    setSelected(index)
    guide.current?.querySelector<HTMLButtonElement>(`[data-chapter="${index}"]`)?.focus()
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing || event.target instanceof HTMLInputElement) return
    if (event.key === "Escape" && event.repeat) event.preventDefault()
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (/^[1-3]$/.test(event.key) && !event.repeat) {
      event.currentTarget.querySelector<HTMLButtonElement>(`[data-choice="${event.key}"]`)?.click()
      return
    }
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    if (!forward && event.key !== "ArrowLeft" && event.key !== "ArrowUp") return
    event.preventDefault()
    select((selected + (forward ? 1 : -1) + CHAPTERS.length) % CHAPTERS.length)
  }

  return <div className={styles.guide} ref={guide}>
    {scene && <CampaignScene scene={scene} selected={selected} seals={seals.length} solved={tactics} setSolved={saveTactics} back={back} play={play} />}
    <div hidden={!!scene} onKeyDown={navigate}>
      <div className={styles.tools}>
        <button type="button" onClick={onBack}><ArrowLeft size={17} aria-hidden />{es ? "Mapa" : "Map"}</button>
        <button type="button" aria-pressed={enabled} aria-label={es ? "Efectos de sonido" : "Sound effects"} onClick={toggle}>
          <Volume2 size={18} aria-hidden />
        </button>
        <button type="button" aria-pressed={musicEnabled} aria-label={es ? "Música" : "Music"} onClick={toggleMusic}>
          <Music size={18} aria-hidden />
        </button>
      </div>
      <div className={styles.index} role="group" aria-label={es ? "Capítulos" : "Chapters"}>
        {CHAPTERS.map((id, index) => (
          <button key={id} type="button" data-chapter={index} aria-pressed={selected === index}
            aria-label={`${roman(index + 1)}. ${t.nav[id]}, ${district(id)}${seals.includes(id) ? (es ? ", sello obtenido" : ", seal earned") : ""}`}
            onClick={() => select(index)}
            onKeyDown={event => {
              if (event.key === "Enter" && selected === index && !event.repeat) {
                event.preventDefault()
                link.current?.click()
              }
            }}>
            {roman(index + 1)}
            {seals.includes(id) && <Check size={13} aria-hidden />}
            <span>{t.nav[id]}</span>
          </button>
        ))}
      </div>
      <div className={styles.entry} data-night={night}>
        <div aria-live="polite" aria-atomic="true">
          <button type="button" className={styles.travel} onClick={() => onVisit(chapterDistrict[destination])}>
            {current === chapterDistrict[destination] ? (es ? "Volver a" : "Return to") : (es ? "Ir a" : "Go to")} {district(destination)} <ArrowRight size={14} aria-hidden />
          </button>
          <h3>{roman(selected + 1)}. {t.nav[destination]}</h3>
        </div>
        <Link href={`/#${destination}`} ref={link} onNavigate={() => play("confirm")}>
          {es ? "Abrir capítulo" : "Open chapter"} <ArrowRight size={17} aria-hidden />
        </Link>
      </div>
      <SceneMenu selected={selected} open={(next, button) => {
        opener.current = button
        play("confirm")
        setScene(next)
      }} />
      <section className={styles.quest}>
        <h4>{es ? "Retos opcionales del diario" : "Optional journal challenges"}</h4>
        <BeaconQuest key={destination} destination={destination} seals={seals} select={select} play={play}
          save={save} />
      </section>
    </div>
  </div>
}
