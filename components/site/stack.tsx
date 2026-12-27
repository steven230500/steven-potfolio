"use client"

import { stackLines } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { Section } from "./section"
import c from "./chapters.module.css"

export function Stack() {
  const { language, t } = useLanguage()
  const labels = language === "es"
    ? ["Móvil", "Web", "Backend y API", "Datos", "Infraestructura"]
    : ["Mobile", "Web", "Backend and APIs", "Data", "Infrastructure"]

  return (
    <Section id="stack" title={t.stack.title}>
      <dl className={c.skills}>
        {stackLines.map((line, i) => (
          <div key={line.lead.en}>
            <dt>{labels[i]}</dt>
            <dd>{line.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
