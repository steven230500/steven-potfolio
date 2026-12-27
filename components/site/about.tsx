"use client"

import { useLanguage } from "@/lib/language-context"
import { Section } from "./section"
import c from "./chapters.module.css"

export function About() {
  const { t } = useLanguage()
  const f = t.about.facts
  const facts: [string, string][] = [
    [f.based, f.basedValue],
    [f.studied, f.studiedValue],
    [f.languages, f.languagesValue],
    [f.availability, f.availabilityValue],
  ]

  return (
    <Section id="about" title={t.about.title}>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr] lg:gap-16">
        <div className="max-w-[68ch] space-y-3 text-text-2">
          <p className="text-text">{t.about.p1}</p>
          <p className="text-text-2 text-pretty">{t.about.p2}</p>
          <p className="text-text-2 text-pretty">{t.about.p3}</p>
        </div>

        <dl className={c.facts}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-small text-text-3">{label}</dt>
              <dd className="mt-0.5 text-small font-semibold text-text">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  )
}
