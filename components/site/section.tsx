"use client"

import type { ReactNode } from "react"
import { useLanguage } from "@/lib/language-context"
import { cn } from "@/lib/utils"
import s from "./chapters.module.css"

/** Reading order of the journal. The hero is the index (#top). */
export const CHAPTERS = ["work", "experience", "stack", "about", "contact"] as const
export type ChapterId = (typeof CHAPTERS)[number]

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
export const roman = (n: number) => ROMAN[n - 1] ?? String(n)

const LABELS = {
  es: { chapter: "Capítulo", next: "Siguiente capítulo", index: "Volver al índice", end: "Fin del diario" },
  en: { chapter: "Chapter", next: "Next chapter", index: "Back to the index", end: "End of the journal" },
} as const

export function useChapterLabels() {
  const { language } = useLanguage()
  return LABELS[language === "es" ? "es" : "en"]
}

function useChapterTitle() {
  const { t } = useLanguage()
  return (id: ChapterId) => t[id].title
}

/** Small compass-rose crest: original ornament, drawn as a thin stroke. */
export function Crest({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn(s.crest, className)}>
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8.5" opacity="0.6" />
        <path d="M12 2.5 13.6 10.4 21.5 12 13.6 13.6 12 21.5 10.4 13.6 2.5 12 10.4 10.4Z" />
        <path d="M12 7.5 12.9 11.1 16.5 12 12.9 12.9 12 16.5 11.1 12.9 7.5 12 11.1 11.1Z" fill="currentColor" stroke="none" opacity="0.8" />
      </g>
    </svg>
  )
}

/** Rule · diamond · rule. */
export function Divider({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn(s.divider, className)}>
      <span className={s.diamond} />
    </div>
  )
}

/** Journal header: "Chapter II" mark, crest, serif title, italic lede. */
export function ChapterHeader({ id, title, lede }: { id: ChapterId; title: string; lede?: string }) {
  const L = useChapterLabels()
  const n = CHAPTERS.indexOf(id) + 1

  return (
    <header className={cn(s.head, "mb-10 sm:mb-14 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-x-16")}>
      <div className="flex flex-col gap-3">
        <p className={s.mark}>
          <Crest />
          <span>
            {L.chapter} <span className={s.numeral}>{roman(n)}</span>
          </span>
          <span aria-hidden className={s.rule} />
        </p>
        <h2 id={`${id}-title`} className={s.title}>
          {title}
        </h2>
      </div>
      {lede && <p className={cn(s.lede, "lg:pb-2 lg:text-right")}>{lede}</p>}
    </header>
  )
}

function ArrowIcon({ dir }: { dir: "right" | "up" }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={s.arrow}>
      <path
        d={dir === "right" ? "M3 8h10M9 4l4 4-4 4" : "M8 13V3M4 7l4-4 4 4"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Continuation: back to the index (#top) and on to the next chapter. */
export function ChapterFooter({ id }: { id: ChapterId }) {
  const L = useChapterLabels()
  const titleOf = useChapterTitle()
  const i = CHAPTERS.indexOf(id)
  const next = CHAPTERS[i + 1]

  return (
    <nav aria-label={`${L.chapter} ${roman(i + 1)}`} className={s.foot}>
      <a href="#top" className={cn(s.link, s.up)}>
        <ArrowIcon dir="up" />
        {L.index}
      </a>
      {next ? (
        <a href={`#${next}`} className={cn(s.link, s.next)}>
          <span>
            <span className={s.nextLabel}>
              {L.next} · {roman(i + 2)}
            </span>
            <span className={s.nextTitle}>{titleOf(next)}</span>
          </span>
          <ArrowIcon dir="right" />
        </a>
      ) : (
        <p className={cn(s.nextLabel, "italic")}>{L.end}</p>
      )}
    </nav>
  )
}

/** Every below-fold chapter: numbered journal header, content, continuation footer. */
export function Section({
  id,
  title,
  lede,
  children,
  className,
}: {
  id: ChapterId
  title: string
  lede?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={`${id}-title`}
      className={cn(s.chapter, "px-[var(--gutter)] py-16 sm:py-24", className)}
    >
      <div className="mx-auto max-w-[var(--page)]">
        <ChapterHeader id={id} title={title} lede={lede} />
        {children}
        <ChapterFooter id={id} />
      </div>
    </section>
  )
}

/** External link with the north-east arrow that nudges on hover. */
export function ExternalLink({
  href,
  children,
  className,
  label,
}: {
  href: string
  children: ReactNode
  className?: string
  label?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={cn(
        "group/link inline-flex items-center gap-1 underline decoration-line-strong decoration-1 underline-offset-4 transition-[color,text-decoration-color] duration-[var(--dur-1)] hover:text-accent hover:decoration-accent",
        className,
      )}
    >
      {children}
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className="size-[0.8em] shrink-0 transition-transform duration-[var(--dur-2)] ease-[var(--ease-out)] group-hover/link:-translate-y-px group-hover/link:translate-x-px motion-reduce:transition-none"
      >
        <path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  )
}
