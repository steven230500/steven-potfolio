"use client"

import { useState } from "react"
import { jobs } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { Plus } from "./icons"
import { ExternalLink, Section } from "./section"
import c from "./chapters.module.css"

const recentCount = 3

export function Experience() {
  const { language, t } = useLanguage()
  const [expanded, setExpanded] = useState(false)
  const rows = jobs.map(job => (
    <li key={job.company} className={c.job}>
      <div>
        <h3>{job.company}</h3>
        <p className="text-small font-semibold">{job.role}</p>
        <p className="text-small text-text-2">{job.period[language]} · {job.place[language]}</p>
      </div>
      <div>
        <p className="max-w-[68ch] text-text-2">{job.summary[language]}</p>
        {job.links.length > 0 && (
          <ul className="flex flex-wrap gap-x-5 text-small">
            {job.links.map(link => (
              <li key={link.url}>
                <ExternalLink href={link.url} className="min-h-11">{link.name}</ExternalLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  ))
  const es = language === "es"

  return (
    <Section id="experience" title={t.experience.title}>
      <ol>{rows.slice(0, recentCount)}</ol>
      {jobs.length > recentCount && (
        <button
          type="button"
          className="mt-4"
          data-action="outline"
          aria-expanded={expanded}
          aria-controls="experience-jobs"
          onClick={() => setExpanded(current => !current)}
        >
          <Plus size={16} aria-hidden className={expanded ? "rotate-45" : ""} />
          {expanded
            ? (es ? "Mostrar menos" : "Show less")
            : (es ? "Ver trayectoria completa" : "Show full work history")}
        </button>
      )}
      <ol id="experience-jobs" className="mt-6" start={recentCount + 1} hidden={!expanded}>
        {rows.slice(recentCount)}
      </ol>
    </Section>
  )
}
