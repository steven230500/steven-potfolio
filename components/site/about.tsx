"use client"

import { useLanguage } from "@/lib/language-context"
import Link from "next/link"
import { Stack } from "./stack"
import { Section } from "./section"
import c from "./chapters.module.css"

export function About() {
  const { t, language } = useLanguage()
  const f = t.about.facts
  const facts: [string, string][] = [
    [f.based, f.basedValue],
    [f.studied, f.studiedValue],
    [f.languages, f.languagesValue],
  ]

  return (
    <Section id="about" title={language === "es" ? "Perfil profesional" : "Professional profile"}>
      <div className={c.profile}>
        <div>
          <p className="max-w-[58ch] text-pretty">{t.about.p1}</p>
          <dl className={c.facts}>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-small text-text-3">{label}</dt>
                <dd className="mt-0.5 text-small font-semibold text-text">{value}</dd>
              </div>
            ))}
          </dl>
          <Link href="/cv" prefetch={false} data-action="text">
            {language === "es" ? "Ver CV completo" : "View full CV"}
          </Link>
        </div>
        <Stack />
      </div>
    </Section>
  )
}
