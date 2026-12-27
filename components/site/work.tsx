"use client"

import Image from "next/image"
import { useId, useRef, useState } from "react"
import { otherBuilds, projects, type Project } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { AppleLogo, GooglePlayLogo, Plus } from "./icons"
import { ExternalLink, Section } from "./section"
import styles from "./work.module.css"

const initialCount = 3
const technologies = Array.from(new Set(projects.flatMap((project) => project.stack))).sort()

function ProjectRow({ project, hidden }: { project: Project; hidden: boolean }) {
  const { t, language } = useLanguage()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const headingId = useId()

  return (
    <li hidden={hidden} className="border-t border-line">
      <article aria-labelledby={headingId} className={styles.row}>
        {project.image && (
          <Image src={project.image} alt={`${language === "es" ? "Captura de" : "Screenshot of"} ${project.name}`}
            width={1200} height={750}
            sizes="(min-width: 760px) 350px, 100vw" className={styles.preview} />
        )}
        <header>
          <h3 id={headingId}>{project.name}</h3>
          <p className="text-small text-text-2">
            {project.sector[language]}{project.status === "beta" && ` · ${t.work.beta}`}
          </p>
          {project.role && <p className="text-small font-semibold">{project.role[language]}</p>}
        </header>
        <p className={styles.description}>{project.summary[language]}</p>
        <div className={styles.links}>
          <ExternalLink href={project.url} className="font-semibold">{project.domain}</ExternalLink>
          <button type="button" data-action="outline" aria-expanded={open}
            aria-controls={panelId} aria-describedby={headingId} onClick={(event) => {
              const trigger = event.currentTarget
              setOpen(!open)
              if (!open && window.innerHeight - trigger.getBoundingClientRect().bottom < 200) {
                trigger.scrollIntoView({ block: "center" })
              }
            }}>
            <Plus size={16} aria-hidden className={open ? "rotate-45" : ""} />
            {open ? t.work.close : t.work.open}
          </button>
        </div>
      </article>
      <div id={panelId} className="expand" data-open={open} inert={!open}>
        <div>
          <div className={`expand-inner ${styles.panel}`}>
            <div>
              <h4 className="font-semibold">{project.status === "beta" ? t.work.beta : t.work.operated}</h4>
              <p className="text-text-2">{project.operated[language]}</p>
              <p className="my-3 text-small">{project.stack.join(" · ")}</p>
              {project.links?.map(link => (
                <ExternalLink key={link.url} href={link.url} className="mr-4 min-h-11">{link.label[language]}</ExternalLink>
              ))}
              {project.apps && (
                <ul aria-label={t.work.apps} className="text-small">
                  {project.apps.map((app) => (
                    <li key={app.appStore} className={styles.links}>
                      <span className="font-semibold text-text">{app.name[language]}</span>
                      <a
                        href={app.appStore}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${app.name[language]}, App Store`}
                        className={styles.store}
                      >
                        <AppleLogo size={16} weight="fill" /> App Store
                      </a>
                      <a
                        href={app.googlePlay}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${app.name[language]}, Google Play`}
                        className={styles.store}
                      >
                        <GooglePlayLogo size={16} weight="fill" /> Google Play
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}

export function Work() {
  const { language, t } = useLanguage()
  const es = language === "es"
  const [technology, setTechnology] = useState("")
  const selectRef = useRef<HTMLSelectElement>(null)
  const [expanded, setExpanded] = useState(false)
  const moreId = useId()
  const matches = projects.map((project, index) =>
    technology ? project.stack.includes(technology) : expanded || index < initialCount
  )
  const count = matches.filter(Boolean).length
  const rows = projects.map((project, index) => (
    <ProjectRow key={project.domain} project={project} hidden={!matches[index]} />
  ))

  return (
    <Section id="work" title={t.work.title}>
      <div className={styles.filters}>
        <label className="flex flex-wrap items-center gap-2">
          {es ? "Tecnología" : "Technology"}
          <select
            ref={selectRef}
            className={styles.select}
            value={technology}
            onChange={(event) => {
              setTechnology(event.target.value)
            }}
          >
            <option value="">{es ? "Todas" : "All"}</option>
            {technologies.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          hidden={!technology}
          className={styles.clear}
          onClick={() => {
            setTechnology("")
            selectRef.current?.focus()
          }}
        >
          {es ? "Limpiar filtro" : "Clear filter"}
        </button>
        <span role="status" aria-atomic="true" className="ml-auto text-small">
          {es ? `${count} de ${projects.length} proyectos` : `${count} of ${projects.length} projects`}
        </span>
      </div>
      <ul className="border-b border-line" hidden={!matches.slice(0, initialCount).some(Boolean)}>
        {rows.slice(0, initialCount)}
      </ul>
      {!technology && (
        <button
          type="button"
          data-action="outline"
          className={expanded ? "my-5" : "mt-5"}
          aria-expanded={expanded}
          aria-controls={moreId}
          onClick={() => setExpanded(!expanded)}
        >
          <Plus size={16} aria-hidden className={expanded ? "rotate-45" : ""} />
          {expanded
            ? (es ? "Mostrar menos" : "Show less")
            : (es ? `Ver los ${projects.length} proyectos` : `Show all ${projects.length} projects`)}
        </button>
      )}
      <div id={moreId} hidden={!expanded && !technology}>
        <ul className="border-b border-line" hidden={!matches.slice(initialCount).some(Boolean)}>
          {rows.slice(initialCount)}
        </ul>
        <div className="mt-6" hidden={!!technology}>
          <h3 className="mb-3 text-title">{t.work.other}</h3>
          <ul className="grid gap-4 md:grid-cols-2">
            {otherBuilds.map((p) => (
              <li key={p.url} className="max-w-[var(--measure)]">
                <ExternalLink href={p.url} className="min-h-11 font-semibold">
                  {p.name}
                </ExternalLink>
                <p className="mt-1 text-small text-text-2 text-pretty">{p.summary[language]}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
