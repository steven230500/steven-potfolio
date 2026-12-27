"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, Compass, Download, Menu, X } from "lucide-react"
import { restore } from "@/lib/harbor/progress"
import { useLanguage } from "@/lib/language-context"
import { ThemeToggle } from "./theme-toggle"
import { Crest } from "./section"
import styles from "./campaign.module.css"

function restoreWalk() {
  const saved = restore()
  return saved?.hasGame ? Number(saved.boarded) + Number(saved.repaired) + Number(saved.projected) + saved.seals.length : null
}

export function Hero() {
  const { language, toggleLanguage, t } = useLanguage()
  const es = language === "es"
  const [walk, setWalk] = useState<number | null>(null)
  const options = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const sync = () => setWalk(restoreWalk())
    sync()
    window.addEventListener("pageshow", sync)
    return () => window.removeEventListener("pageshow", sync)
  }, [])

  useEffect(() => {
    const details = options.current
    if (!details) return
    function dismiss(event: Event) {
      if (details?.open && !details.contains(event.target as Node)) details.open = false
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && details?.open && !event.defaultPrevented) {
        details.open = false
        details.querySelector("summary")?.focus()
      }
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("focusin", dismiss)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("focusin", dismiss)
      document.removeEventListener("keydown", handleKey)
    }
  }, [])

  return (
    <section id="top" tabIndex={-1} className={styles.scene} aria-labelledby="hero-title"
      onClick={event => {
        const anchor = (event.target as Element).closest("a")
        if (!anchor) return
        if (options.current) options.current.open = false
      }}>
      <a className={styles.skip} href="#work">{t.skip}</a>
      <header className={styles.bar}>
        <div className={styles.location}>
          <Crest /> Cartagena<span>, Colombia</span>
        </div>
        <nav aria-label={es ? "Portafolio" : "Portfolio"}>
          <a href="#experience">{t.nav.experience}</a>
          <a href="#about">{es ? "Perfil" : "Profile"}</a>
          <Link href="/cv?modo=resumen" prefetch={false}>{es ? "Para reclutadores" : "For recruiters"}</Link>
        </nav>
        <button type="button" className={styles.language} aria-label={t.nav.language} onClick={toggleLanguage}>{es ? "EN" : "ES"}</button>
        <ThemeToggle className={styles.desktopTheme} />
        <details ref={options} className={styles.options}>
          <summary aria-label={t.nav.menu}><Menu aria-hidden size={21} /><X aria-hidden size={21} /></summary>
          <div className={styles.sheet}>
            <nav aria-label={es ? "Más opciones" : "More options"}>
              <a href="#about">{es ? "Perfil" : "Profile"}</a>
              <Link href="/cv?modo=resumen" prefetch={false}>{es ? "Para reclutadores" : "For recruiters"}</Link>
            </nav>
            <div className={styles.tools}>
              <span>{es ? "Tema" : "Theme"}</span>
              <ThemeToggle />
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
