"use client"

import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import Link from "next/link"
import { BookOpen, BriefcaseBusiness, ChevronRight, Compass, Gem, Mail, Map, MapPin, Music, Music2, UserRound, Volume2, VolumeX } from "lucide-react"
import { restore } from "@/lib/harbor/progress"
import { useCampaignAudio } from "@/hooks/use-campaign-audio"
import { useLanguage } from "@/lib/language-context"
import { ThemeToggle } from "./theme-toggle"
import { LocalTime } from "./local-time"
import { CHAPTERS, type ChapterId } from "./section"
import { WorldMap } from "./world-map"
import styles from "./campaign.module.css"

const icons = { work: BriefcaseBusiness, experience: BookOpen, stack: Gem, about: UserRound, contact: Mail }
const storageKey = "bay.seals.v1"
const walkMissions = 7

function restoreWalk() {
  const saved = restore()
  return saved ? Number(saved.boarded) + Number(saved.repaired) + Number(saved.projected) + saved.seals.length : null
}

function restoreSeals(): ChapterId[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]")
    if (Array.isArray(saved)) return CHAPTERS.filter(id => saved.includes(id))
  } catch {}
  return []
}

export function Hero() {
  const { language, toggleLanguage, t } = useLanguage()
  const spanish = language === "es"
  const [selected, setSelected] = useState(0)
  const [reading, setReading] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const [seals, setSeals] = useState<ChapterId[] | null>(null)
  const [walk, setWalk] = useState<number | null>(null)
  const { enabled, toggle, play, musicEnabled, toggleMusic } = useCampaignAudio(selected, seals?.length === CHAPTERS.length)
  const menu = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const sync = () => setWalk(restoreWalk())
    sync()
    window.addEventListener("pageshow", sync)
    return () => window.removeEventListener("pageshow", sync)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setReading(entry.intersectionRatio < .08), { threshold: .08 })
    const cover = document.getElementById("top")
    if (cover) observer.observe(cover)
    return () => observer.disconnect()
  }, [])

  function save(updated: ChapterId[]) {
    setSeals(updated)
    try { localStorage.setItem(storageKey, JSON.stringify(updated)) } catch {}
  }

  function openMap() {
    const progress = seals ?? restoreSeals()
    flushSync(() => {
      setSeals(progress)
      if (reading) {
        const current = CHAPTERS.findIndex(id => (document.getElementById(id)?.getBoundingClientRect().bottom ?? 0) > window.innerHeight * .35)
        if (current >= 0) setSelected(current)
      } else if (progress.includes(CHAPTERS[selected]) && progress.length < CHAPTERS.length) {
        setSelected(CHAPTERS.findIndex(id => !progress.includes(id)))
      }
      setMapOpen(true)
    })
    dialog.current?.showModal()
    dialog.current?.querySelector<HTMLButtonElement>('[data-stop][aria-pressed="true"]')?.focus({ preventScroll: true })
    play("confirm")
  }

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (dialog.current?.open || event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || event.isComposing) return
      const target = event.target
      if (!(target instanceof HTMLElement) || target.isContentEditable || target.closest("input,textarea,select,dialog,[role=dialog]")) return
      const links = menu.current?.querySelectorAll("a")
      if (!links?.length) return
      if (event.key === "Escape" && window.scrollY > 0) {
        window.location.hash = "top"
        links[selected].focus({ preventScroll: true })
        play("back")
        return
      }
      const atStart = (target === document.body || target.id === "top") && window.scrollY === 0
      if (!atStart && !menu.current?.contains(target)) return
      if (event.key === "Enter" && atStart) {
        event.preventDefault()
        links[selected].click()
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      links[(selected + step + links.length) % links.length].focus()
    }

    function followLink(event: MouseEvent) {
      if (!(event.target instanceof Element) || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!anchor) return
      const index = CHAPTERS.findIndex(id => anchor.hash === `#${id}`)
      if (index >= 0) {
        setSelected(index)
        play("confirm")
      } else if (anchor.hash === "#top") play("back")
    }

    document.addEventListener("keydown", handleKey)
    document.addEventListener("click", followLink)
    return () => {
      document.removeEventListener("keydown", handleKey)
      document.removeEventListener("click", followLink)
    }
  }, [selected, play])

  function select(index: number) {
    if (index !== selected) play("select")
    setSelected(index)
  }

  const music = (
    <button type="button" onClick={toggleMusic} aria-pressed={musicEnabled} aria-label={spanish ? "Música" : "Music"}
      title={spanish ? "Música ambiental" : "Ambient music"}>
      {musicEnabled ? <Music size={19} /> : <Music2 size={19} />}
    </button>
  )

  return (
    <section id="top" tabIndex={-1} className={styles.scene} aria-labelledby="hero-title">
      <a className={styles.skip} href="#work">{t.skip}</a>
      <header className={styles.bar}>
        <div className={styles.brand}>
          <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true" fill="none" stroke="currentColor">
            <circle cx="24" cy="24" r="16" />
            <path d="M10 10 24 18 38 10 30 24 38 38 24 30 10 38 18 24Z" />
            <path fill="currentColor" fillRule="evenodd" stroke="none" d="M24 0 29 19 48 24 29 29 24 48 19 29 0 24 19 19ZM24 15 20 24 24 33 28 24Z" />
          </svg>
          {spanish ? "Portafolio" : "Portfolio"}
        </div>
        <button type="button" className={styles.explore} aria-haspopup="dialog" onClick={openMap}>
          <Map size={20} aria-hidden="true" /><span>{spanish ? "Jugar" : "Play"}<span className={styles.fullLabel}>{spanish ? " en el mapa" : " the map"}</span></span>
        </button>
        <div className={styles.tools}>
          {music}
          <button type="button" onClick={toggle} aria-pressed={enabled} aria-label={spanish ? "Sonido" : "Sound"}>
            {enabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          <ThemeToggle />
          <button type="button" aria-label={t.nav.language} onClick={toggleLanguage}>{spanish ? "EN" : "ES"}</button>
        </div>
      </header>
      <div className={styles.intro}>
        <h1 id="hero-title">Steven Patiño</h1>
        <p>{spanish ? "Ingeniero de sistemas" : "Systems engineer"} <span>✦</span> Full Stack Developer</p>
        <Link href="/puerto" prefetch={false} className={styles.quest} data-progress={walk !== null}>
          <span className={styles.questSigil} aria-hidden="true"><Compass size={26} strokeWidth={1.5} /></span>
          <span className={styles.questText}>
            <small>{walk !== null ? (spanish ? "Partida guardada" : "Saved journey") : (spanish ? "Nueva aventura" : "New adventure")}</small>
            <strong>{walk !== null ? (spanish ? "Continuar en Cartagena" : "Continue in Cartagena") : (spanish ? "Explorar Cartagena" : "Explore Cartagena")}</strong>
            <span className={styles.questMeta}>
              <span className={styles.questPips} aria-hidden="true">
                {Array.from({ length: walkMissions }, (_, index) => <i key={index} data-done={walk !== null && index < walk} />)}
              </span>
              {walk !== null
                ? `${walk}/${walkMissions} ${spanish ? "misiones" : "missions"}`
                : `${walkMissions} ${spanish ? "misiones" : "missions"}`}
            </span>
          </span>
          <ChevronRight className={styles.questGo} size={24} aria-hidden="true" />
        </Link>
        <nav ref={menu} className={styles.menu} aria-label={spanish ? "Capítulos" : "Chapters"}>
          {CHAPTERS.map((id, index) => {
            const Icon = icons[id]
            return (
              <a key={id} href={`#${id}`} data-selected={selected === index} onFocus={() => select(index)}
                onPointerMove={event => {
                  if (event.pointerType !== "mouse" || index === selected) return
                  if (menu.current?.contains(document.activeElement)) event.currentTarget.focus({ preventScroll: true })
                  else select(index)
                }}>
                <Icon size={21} strokeWidth={1.6} aria-hidden="true" />{t.nav[id]}
                <ChevronRight size={18} aria-hidden="true" />
              </a>
            )
          })}
        </nav>
      </div>
      <footer className={styles.foot}>
        <div className={styles.help}>
          <kbd>↑</kbd><kbd>↓</kbd>{spanish ? "Elegir" : "Select"}
          <kbd>Enter</kbd>{spanish ? "Abrir" : "Open"}
          <kbd>Esc</kbd>{spanish ? "Volver" : "Back"}
        </div>
        <div className={styles.location}><MapPin size={16} aria-hidden="true" /> Cartagena, CO <span>✦</span> <LocalTime /></div>
      </footer>
      {reading && (
        <div className={`${styles.tools} ${styles.dock}`}>
          {music}
          <button type="button" aria-haspopup="dialog" onClick={openMap}
            aria-label={spanish ? "Explorar mapa" : "Explore map"}><Map size={22} /></button>
        </div>
      )}
      {mapOpen && seals && <WorldMap dialog={dialog} selected={selected} select={select} play={play} music={music}
        seals={seals} save={save} onClose={() => setMapOpen(false)} />}
    </section>
  )
}
