"use client"

import { Suspense, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react"
import { contact, jobs, projects, stackLines } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./resume.module.css"

export function Resume() {
  return (
    <Suspense fallback={<ResumeView summary={false} />}>
      <ResumeFromUrl />
    </Suspense>
  )
}

function ResumeFromUrl() {
  const params = useSearchParams()
  return <ResumeView summary={params.get("modo") === "resumen"} />
}

function RecruiterSummary() {
  const { language, t } = useLanguage()
  const es = language === "es"
  return (
    <div className={styles.overview}>
      <section>
        <h2>{t.experience.title}</h2>
        {jobs.map((job, index) => (
          <details key={job.company} open={index === 0}>
            <summary>
              <strong>{job.company}</strong> · {job.role}
              <small>{job.period[language]}</small>
            </summary>
            <p>{job.summary[language]}</p>
            <small>{job.stack.join(" · ")}</small>
            <div className={styles.references}>
              {job.links.map(link => <a key={link.url} href={link.url}>{link.name}<ArrowUpRight aria-hidden size={14} /></a>)}
            </div>
          </details>
        ))}
      </section>
      <section id="featured">
        <h2>{es ? "Proyectos destacados" : "Selected projects"}</h2>
        {projects.slice(0, 3).map(project => (
          <div className={styles.highlight} key={project.name}>
            <h3><a href={project.url}>{project.name}{project.status === "beta" && " · Beta"}<ArrowUpRight aria-hidden size={16} /></a></h3>
            <p>{project.sector[language]}</p>
            {project.role && <small>{project.role[language]}</small>}
            <small>{project.stack.join(" · ")}</small>
          </div>
        ))}
        <Link href="/cv#projects" scroll={false}>{es ? "Ver todos los proyectos" : "View all projects"} ({projects.length})</Link>
      </section>
      <section className={styles.skills}>
        <h2>{es ? "Tecnologías" : "Technologies"}</h2>
        {stackLines.map(line => (
          <p key={line.lead.en}>{line.lead[language]} <strong>{line.items.join(", ")}</strong></p>
        ))}
      </section>
    </div>
  )
}

function ResumeView({ summary }: { summary: boolean }) {
  const { language, toggleLanguage, t } = useLanguage()
  const es = language === "es"
  useEffect(() => {
    if (!summary && window.location.hash === "#projects") {
      const section = document.getElementById("projects")
      section?.focus({ preventScroll: true })
      section?.scrollIntoView()
    }
  }, [summary])
  return (
    <main className={styles.cv} data-summary={summary} lang={language}>
      <nav aria-label={es ? "Opciones del CV" : "Résumé options"}>
        <Link href="/"><ArrowLeft aria-hidden size={16} />{es ? "Portafolio" : "Portfolio"}</Link>
        <Link className={styles.mode} data-action="outline" href={summary ? "/cv" : "/cv?modo=resumen"}>
          {summary ? (es ? "CV completo" : "Full CV") : (es ? "Modo reclutador" : "Recruiter view")}
        </Link>
        <button type="button" data-action="outline" onClick={toggleLanguage} aria-label={es ? "Read in English" : "Leer en español"}>{es ? "EN" : "ES"}</button>
        <a data-action="outline" href={`/steven-patino-${language}.pdf`} download>
          <Download size={16} aria-hidden />{es ? "Descargar CV" : "Download CV"}
        </a>
      </nav>
      <header>
        <small>Cartagena de Indias · Colombia</small>
        <h1>Steven Patiño Urquijo</h1>
        <strong>{t.hero.role}</strong>
        <p>{t.hero.lead}</p>
        <p className={styles.facts}>{t.about.facts.studiedValue} · {t.about.facts.languagesValue} · {t.hero.available}</p>
        <div>
          <a href={"mailto:" + contact.email}>{contact.email}</a>
          <a href={contact.phoneHref}>{contact.phoneDisplay}</a>
          <a className={styles.direct} href={contact.whatsapp}>WhatsApp</a>
          <a href={contact.github}>GitHub</a>
          <a href={contact.linkedin}>LinkedIn</a>
          <a href={summary ? "#featured" : "#projects"}>{t.work.title} ↓</a>
        </div>
      </header>
      {summary && <RecruiterSummary />}
      <section>
        <h2>{t.experience.title}</h2>
        {jobs.map(job => <article key={job.company}>
          <div><h3>{job.company}</h3><small>{job.period[language]}</small></div>
          <div><strong>{job.role}</strong><p>{job.summary[language]}</p>
            <div className={styles.references}>
              {job.links.map(link => <a key={link.url} href={link.url}>{link.name}<ArrowUpRight aria-hidden size={14} /></a>)}
            </div>
          </div>
        </article>)}
      </section>
      <section id="projects" tabIndex={-1}>
        <h2>{t.work.title}</h2>
        {projects.map(project => <article key={project.name}>
          <div>
            <h3><a href={project.url}>{project.name} <ArrowUpRight aria-hidden size={16} /></a></h3>
            <small>{project.status === "beta" && "Beta · "}{project.domain}</small>
          </div>
          <div><p>{project.summary[language]}</p><small>{project.stack.join(" · ")}</small></div>
        </article>)}
      </section>
    </main>
  )
}
