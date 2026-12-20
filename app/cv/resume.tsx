"use client"

import Link from "next/link"
import { ArrowLeft, ArrowUpRight, Printer } from "lucide-react"
import { contact, jobs, projects } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./resume.module.css"

export function Resume() {
  const { language, toggleLanguage, t } = useLanguage()
  const es = language === "es"
  return (
    <main className={styles.cv} lang={language}>
      <nav aria-label={es ? "Opciones del CV" : "Résumé options"}>
        <Link href="/"><ArrowLeft size={16} />{es ? "Portafolio" : "Portfolio"}</Link>
        <button type="button" onClick={toggleLanguage} aria-label={es ? "Read in English" : "Leer en español"}>{es ? "EN" : "ES"}</button>
        <button type="button" onClick={() => window.print()}><Printer size={16} />{es ? "Imprimir / PDF" : "Print / PDF"}</button>
      </nav>
      <header>
        <small>Cartagena de Indias · Colombia</small>
        <h1>Steven Patiño Urquijo</h1>
        <strong>{t.hero.role}</strong>
        <p>{t.hero.lead}</p>
        <div>
          <a href={"mailto:" + contact.email}>{contact.email}</a>
          <a href={contact.github}>GitHub</a>
          <a href={contact.linkedin}>LinkedIn</a>
          <a href="#projects">{t.work.title} ↓</a>
        </div>
      </header>
      <section>
        <h2>{t.experience.title}</h2>
        {jobs.map(job => <article key={job.company}>
          <div><h3>{job.company}</h3><small>{job.period[language]}</small></div>
          <div><strong>{job.role}</strong><p>{job.summary[language]}</p></div>
        </article>)}
      </section>
      <section id="projects">
        <h2>{t.work.title}</h2>
        {projects.map(project => <article key={project.name}>
          <div>
            <h3><a href={project.url}>{project.name} <ArrowUpRight size={16} /></a></h3>
            <small>{project.status === "beta" && "Beta · "}{project.domain}</small>
          </div>
          <div><p>{project.summary[language]}</p><small>{project.stack.join(" · ")}</small></div>
        </article>)}
      </section>
    </main>
  )
}
