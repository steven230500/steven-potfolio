"use client"

import { jobs } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { TechChip } from "./icons"
import { cn } from "@/lib/utils"
import { ExternalLink, roman, Section } from "./section"
import c from "./chapters.module.css"

/**
 * A real timeline, so the years are the structure: they sit in their own
 * column and the rule between them fills in as you read (CSS scroll timeline).
 */
export function Experience() {
  const { language, t } = useLanguage()

  return (
    <Section id="experience" title={t.experience.title} lede={t.experience.lede}>
      <div className="relative">
        {/* Track + fill. Hidden on small screens where the layout stacks. */}
        <span aria-hidden className="absolute bottom-2 left-[11rem] top-2 hidden w-px bg-line md:block" />
        <span aria-hidden className="timeline-fill absolute bottom-2 left-[11rem] top-2 hidden w-px bg-accent md:block" />

        <ol>
          {jobs.map((job, i) => {
            const years = job.start === job.end ? job.start : `${job.start}–${job.end.slice(2)}`
            return (
              <li key={`${job.company}-${job.start}`} className="relative pb-10 last:pb-0 md:flex md:gap-0">
                <div className="mb-3 md:mb-0 md:w-[11rem] md:shrink-0 md:pr-6">
                  <div className="flex items-baseline gap-3 md:sticky md:top-[calc(var(--header-h)+1.5rem)] md:flex-col md:gap-1">
                    <span aria-hidden className={c.entryNo}>
                      {roman(i + 1)}
                    </span>
                    <p className={cn(c.serif, "tabular whitespace-nowrap text-title text-text-2")}>{years}</p>
                  </div>
                </div>

                <span
                  aria-hidden
                  className="absolute left-[11rem] top-[0.7rem] hidden size-[9px] -translate-x-1/2 rotate-45 border border-accent bg-bg md:block"
                />

                <div className="max-w-[var(--measure)] md:pl-10">
                  <h3 className={cn(c.serif, "text-[1.375rem] leading-snug text-text sm:text-[1.5rem]")}>
                    {job.company}
                  </h3>
                  <p className="text-small font-semibold text-text">{job.role}</p>
                  <p className="mt-1 text-small text-text-3">
                    <span className="tabular">{job.period[language]}</span> · {job.place[language]}
                  </p>
                  <p className="mt-3 text-small text-text-2 text-pretty">{job.summary[language]}</p>

                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Stack">
                    {job.stack.map((s) => (
                      <li key={s}>
                        <TechChip name={s} size="sm" />
                      </li>
                    ))}
                  </ul>

                  {job.links.length > 0 && (
                    <ul className="mt-1 flex flex-wrap gap-x-5 text-small">
                      {job.links.map((l) => (
                        <li key={l.url}>
                          <ExternalLink href={l.url} className="min-h-11 text-text">
                            {l.name}
                          </ExternalLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </Section>
  )
}
