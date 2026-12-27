"use client"

import { useEffect, useRef, useState } from "react"
import { FileText } from "lucide-react"
import { contact } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { cn } from "@/lib/utils"
import { ArrowUp, Check, Copy, GithubLogo, LinkedinLogo, Phone, WhatsappLogo } from "./icons"
import { Section } from "./section"

export function Contact() {
  const { t, language } = useLanguage()
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email)
      setManual(false)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setManual(true)
    }
  }

  const channels = [
    { href: "/cv", label: language === "es" ? "CV en línea" : "Online résumé", Icon: FileText },
    { href: contact.phoneHref, label: `${t.contact.call} ${contact.phoneDisplay}`, Icon: Phone },
    { href: contact.github, label: "GitHub", Icon: GithubLogo, external: true },
    { href: contact.linkedin, label: "LinkedIn", Icon: LinkedinLogo, external: true },
  ]

  return (
    <Section id="contact" title={t.contact.title}>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${contact.email}`}
          className="inline-flex max-w-full min-h-11 items-center break-all font-[family-name:var(--font-display,Georgia)] text-[clamp(1rem,5.2vw,2.5rem)] font-normal leading-tight text-accent underline decoration-transparent decoration-[0.06em] underline-offset-[0.18em] transition-[text-decoration-color] duration-[var(--dur-2)] hover:decoration-accent"
        >
          {contact.email}
        </a>
        <a href={contact.whatsapp} data-action="primary" target="_blank" rel="noopener noreferrer">
          <WhatsappLogo size={18} aria-hidden />{t.contact.whatsapp}
        </a>
        <button type="button" onClick={copyEmail} data-action="outline">
          <span className="relative grid size-4 place-items-center" aria-hidden>
            <Copy
              size={16}
              className={cn(
                "col-start-1 row-start-1 transition-[opacity,scale] duration-[var(--dur-2)] motion-reduce:transition-none",
                copied ? "scale-50 opacity-0" : "opacity-100",
              )}
            />
            <Check
              size={16}
              weight="bold"
              className={cn(
                "col-start-1 row-start-1 transition-[opacity,scale] duration-[var(--dur-2)] ease-[var(--ease-out)] motion-reduce:transition-none",
                copied ? "opacity-100" : "scale-50 opacity-0",
              )}
            />
          </span>
          <span aria-live="polite">{copied ? t.contact.copied : t.contact.copy}</span>
        </button>
      </div>
      {manual && <p role="status" className="mt-3 text-small">
        {language === "es" ? "Selecciona el correo para copiarlo manualmente." : "Select the email address to copy it manually."}
      </p>}

      <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
        <li>
          <a href={`/steven-patino-${language}.pdf`} download data-action="outline">
            <FileText size={17} aria-hidden />{language === "es" ? "Descargar CV" : "Download CV"}
          </a>
        </li>
        {channels.map(({ href, label, Icon, external }) => (
          <li key={href}>
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              data-action="text"
            >
              <Icon size={18} aria-hidden />
              {label}
            </a>
          </li>
        ))}
      </ul>

      <footer className="mt-6 flex flex-col gap-2 border-t border-line pt-4 text-meta text-text-3 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} Steven Patiño Urquijo. {t.footer.built}
        </p>
        <a href="#top" className="inline-flex min-h-11 items-center gap-1.5 text-text-2 hover:text-text">
          <ArrowUp size={14} />
          {language === "es" ? "Volver arriba" : "Back to top"}
        </a>
      </footer>
    </Section>
  )
}
