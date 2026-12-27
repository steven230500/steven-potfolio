"use client"

import { CHAPTERS, type ChapterId } from "@/lib/harbor/chapters"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import s from "./chapters.module.css"

/** Reading order of the journal. The hero is the index (#top). */
export { CHAPTERS, type ChapterId }

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
export const roman = (n: number) => ROMAN[n - 1] ?? String(n)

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

export function Section({ id, title, children }: {
  id: ChapterId
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className={s.section}>
      <div className={s.content}>
        <h2 id={`${id}-title`} className={s.title}>{title}</h2>
        {children}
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
        "group/link inline-flex items-center gap-1 text-accent underline decoration-line-strong decoration-1 underline-offset-4 transition-[color,text-decoration-color] duration-[var(--dur-1)] hover:text-accent hover:decoration-accent",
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
