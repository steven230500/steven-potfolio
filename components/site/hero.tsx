"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, Compass, Download, Menu, Music, Volume2, X } from "lucide-react"
import { restore } from "@/lib/harbor/progress"
import { useCampaignAudio } from "@/hooks/use-campaign-audio"
import { useLanguage } from "@/lib/language-context"
import { ThemeToggle } from "./theme-toggle"
import { LocalTime } from "./local-time"
import { CHAPTERS, Crest } from "./section"
import styles from "./campaign.module.css"

function restoreWalk() {
  const saved = restore()
  return saved?.hasGame ? Number(saved.boarded) + Number(saved.repaired) + Number(saved.projected) + saved.seals.length : null
}

export function Hero() {
  const { language, toggleLanguage, t } = useLanguage()
  const es = language === "es"
  const [walk, setWalk] = useState<number | null>(null)
  const [selected, setSelected] = useState(0)
  const { enabled, toggle, play, musicEnabled, toggleMusic } = useCampaignAudio(selected, walk === 7)
  const cover = useRef<HTMLElement>(null)
  const options = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const sync = () => setWalk(restoreWalk())
    sync()
    window.addEventListener("pageshow", sync)
    return () => window.removeEventListener("pageshow", sync)
  }, [])

  useEffect(() => {
    const details = options.current
    const hero = cover.current
    if (!details || !hero) return
    function dismiss(event: Event) {
      if (details?.open && !details.contains(event.target as Node)) details.open = false
    }
    function handleKey(event: KeyboardEvent) {
      if (!hero || !details || event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey || event.isComposing) return
      const target = event.target
      if (!(target instanceof HTMLElement) || target.isContentEditable || target.closest("input,textarea,select,dialog,[role=dialog]")) return
      if (details.open) {
        if (event.key === "Escape") {
          details.open = false
          details.querySelector("summary")?.focus()
        }
        return
      }
      const links = CHAPTERS.map(id => hero.querySelector<HTMLAnchorElement>(`a[href="#${id}"]`))
        .filter((link): link is HTMLAnchorElement => !!link?.offsetWidth)
      if (!links.length) return
      if (event.key === "Escape" && window.scrollY > 0) {
        window.location.hash = "top"
        links[0].focus({ preventScroll: true })
        play("back")
        return
      }
      const start = (target === document.body || target === hero) && window.scrollY === 0
      if (start && event.key === "Enter") {
        event.preventDefault()
        links[0].click()
      }
      const index = links.findIndex(link => link === target)
      if (!start && index < 0) return
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      links[(Math.max(index, 0) + step + links.length) % links.length].focus()
      play("select")
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("focusin", dismiss)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("focusin", dismiss)
      document.removeEventListener("keydown", handleKey)
    }
  }, [play])

  return (
    <section ref={cover} id="top" tabIndex={-1} className={styles.scene} aria-labelledby="hero-title"
      onClick={event => {
        const anchor = (event.target as Element).closest("a")
        if (!anchor) return
        if (options.current) options.current.open = false
        const index = CHAPTERS.findIndex(id => anchor.hash === "#" + id)
        if (index >= 0) setSelected(index)
        play("confirm")
      }}>
      <a className={styles.skip} href="#work">{t.skip}</a>
      <header className={styles.bar}>
        <div className={styles.location}>
          <Crest /> Cartagena<span>, Colombia</span>
          <div><LocalTime /></div>
        </div>
        <nav aria-label={es ? "Portafolio" : "Portfolio"}>
          <a href="#experience">{t.nav.experience}</a>
          <a href="#stack">{t.nav.stack}</a>
          <a href="#about">{t.nav.about}</a>
          <Link href="/cv?modo=resumen" prefetch={false}>{es ? "Para reclutadores" : "For recruiters"}</Link>
        </nav>
        <button type="button" className={styles.language} aria-label={t.nav.language} onClick={toggleLanguage}>{es ? "EN" : "ES"}</button>
        <details ref={options} className={styles.options}>
          <summary aria-label={t.nav.menu}><Menu aria-hidden size={21} /><X aria-hidden size={21} /></summary>
          <div className={styles.sheet}>
            <div className={styles.compact}>
              <a href="#stack">{t.nav.stack}</a>
              <a href="#about">{t.nav.about}</a>
              <Link href="/cv?modo=resumen" prefetch={false}>{es ? "Para reclutadores" : "For recruiters"}</Link>
            </div>
            <Link href="/cv" prefetch={false}>{es ? "Ver CV en línea" : "View résumé online"}</Link>
            <Link href="/puerto?mapa=1" prefetch={false}>{es ? "Mapa de Cartagena" : "Cartagena map"}</Link>
            <div className={styles.tools}>
              <ThemeToggle />
              <button type="button" onClick={toggle} aria-pressed={enabled} aria-label={es ? "Sonido" : "Sound"}><Volume2 size={18} /></button>
              <button type="button" onClick={toggleMusic} aria-pressed={musicEnabled} aria-label={es ? "Música" : "Music"}><Music size={18} /></button>
            </div>
          </div>
        </details>
      </header>
      <div className={styles.intro}>
        <p className={styles.available}>{es ? "Disponible para trabajo remoto y freelance" : "Open to remote roles and freelance work"}</p>
        <h1 id="hero-title">Steven Patiño</h1>
        <p className={styles.role}>Full Stack Developer</p>
        <p className={styles.lead}>{es
          ? "Soy ingeniero de sistemas con 8 años de experiencia. Desarrollo aplicaciones móviles y web, y gestiono la infraestructura que las mantiene en línea."
          : "I’m a systems engineer with 8 years of experience. I build mobile and web apps and manage the infrastructure that keeps them running."}</p>
        <div className={styles.actions}>
          <a data-action="primary" href="#work">{es ? "Ver proyectos" : "View projects"}<ArrowDown size={17} aria-hidden /></a>
          <a href={`/steven-patino-${language}.pdf`} download data-action="outline"><Download size={17} aria-hidden />{es ? "Descargar CV" : "Download CV"}</a>
          <a data-action="text" href="#contact">{es ? "Contactarme" : "Contact me"}<ArrowUpRight size={17} aria-hidden /></a>
        </div>
      </div>
      <Link href="/puerto" prefetch={false} className={styles.quest}>
        <Compass aria-hidden size={25} strokeWidth={1.6} />
        <span>{walk === null ? (es ? "Explorar Cartagena" : "Explore Cartagena") : (es ? "Continuar en Cartagena" : "Continue in Cartagena")}
          <small>{es ? "Juego interactivo" : "Interactive game"}{walk !== null && ` · ${walk}/7`}</small>
        </span>
        <ArrowUpRight size={16} aria-hidden />
      </Link>
    </section>
  )
}
