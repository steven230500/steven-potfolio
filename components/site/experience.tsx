"use client"

import { jobs } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { ExternalLink, Section } from "./section"
import c from "./chapters.module.css"

export function Experience() {
  const { language, t } = useLanguage()
  return (
    <Section id="experience" title={t.experience.title}>
      <ol>
        {jobs.map(job => (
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
        ))}
      </ol>
    </Section>
  )
}
