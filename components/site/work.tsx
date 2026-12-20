"use client"

import Image from "next/image"
import { useEffect, useId, useRef, useState, type PointerEvent } from "react"
import { otherBuilds, projects, type Project } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import { cn } from "@/lib/utils"
import { AppleLogo, GooglePlayLogo, Plus } from "./icons"
import { TechChip } from "./icons"
import { Divider, ExternalLink, roman, Section } from "./section"
import c from "./chapters.module.css"
import styles from "./work.module.css"

const technologies = Array.from(new Set(projects.flatMap((project) => project.stack))).sort()

/**
 * Signature: a browser frame with the real domain and a real screenshot.
 * It proves the site exists and runs; it is the only framed object on the page.
 */
function BrowserFrame({ project }: { project: Project }) {
  return (
    <figure className="overflow-hidden rounded-frame border border-line bg-surface">
      <div className="flex items-center gap-3 border-b border-line px-3 py-2">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-surface-2 px-2.5 py-1 font-mono text-meta text-text-2">
          <svg viewBox="0 0 16 16" aria-hidden className="size-3 shrink-0 text-live">
            <path
              d="M4.5 7V5.5a3.5 3.5 0 0 1 7 0V7M3.5 7h9v6.5h-9z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="truncate">{project.domain}</span>
        </span>
      </div>
      <div className="relative aspect-[16/10] bg-surface-2">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.name}
            fill
            sizes="(min-width: 1024px) 34rem, 100vw"
            className="object-cover"
          />
        ) : project.logo ? (
          <div className="absolute inset-0 grid place-items-center p-10">
            <div className="relative size-32">
              <Image src={project.logo} alt={project.name} fill sizes="8rem" className="object-contain" />
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center p-8">
            <span className="wide text-section font-extrabold tracking-[-0.03em] text-accent">{project.name}</span>
          </div>
        )}
      </div>
    </figure>
  )
}

/**
 * Desktop-only: while the pointer is over a closed row, a small screenshot
 * trails the cursor. One element for the whole list; position is written to
 * CSS variables so moving the mouse never re-renders React.
 */
function useHoverPreview() {
  const ref = useRef<HTMLDivElement>(null)
  const [image, setImage] = useState<string | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  const move = (e: PointerEvent) => {
    const el = ref.current
    if (!el) return
    el.style.setProperty("--px", `${e.clientX}px`)
    el.style.setProperty("--py", `${e.clientY}px`)
  }

  const preview = enabled ? (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none fixed left-0 top-0 z-40 w-72 overflow-hidden rounded-frame border border-line bg-surface shadow-[0_24px_48px_-24px_rgb(13_18_32/0.45)]",
        "translate-x-[calc(var(--px,0px)+1.5rem)] translate-y-[calc(var(--py,0px)-50%)]",
        "transition-[translate,opacity,scale] duration-[var(--dur-3)] ease-[var(--ease-out)]",
        image ? "scale-100 opacity-100" : "scale-90 opacity-0",
      )}
    >
      <div className="relative aspect-[16/10]">
        {image && <Image src={image} alt="" fill sizes="18rem" className="object-cover object-top" />}
      </div>
    </div>
  ) : null

  return { preview, move, show: (src?: string) => enabled && setImage(src ?? null), hide: () => setImage(null) }
}

type Hover = ReturnType<typeof useHoverPreview>

function ProjectRow({
  project,
  index,
  hidden,
  hover,
}: {
  project: Project
  index: number
  hidden: boolean
  hover: Hover
}) {
  const { language, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const headingId = useId()

  return (
    <li hidden={hidden} className="border-t border-line">
      <article aria-labelledby={headingId} className={styles.row}>
        <header
          className={styles.head}
          onPointerEnter={() => !open && hover.show(project.image)}
          onPointerLeave={hover.hide}
          onPointerMove={hover.move}
        >
          <p className={styles.meta}>
            <span aria-hidden className={c.fileNo}>
              {roman(index + 1)}.
            </span>
            {project.status === "beta" ? (
              <span className="rounded-chip border border-line-strong px-1.5 text-text-2">{t.work.beta}</span>
            ) : (
              <>
                <span aria-hidden className="size-1.5 rounded-full bg-live" />
                <span>{t.work.live}</span>
              </>
            )}
          </p>
          <h3 id={headingId} className={cn(c.serif, styles.name)}>
            {project.name}
          </h3>
          <p className="text-small text-text-2">{project.sector[language]}</p>
          {project.role && <p className="text-small font-semibold text-text">{project.role[language]}</p>}
        </header>

        <div className={styles.body}>
          <p className="text-small text-text text-pretty">{project.summary[language]}</p>

          <ul className="flex flex-wrap gap-1.5" aria-label={t.work.stack}>
            {project.stack.map((s) => (
              <li key={s}>
                <TechChip name={s} size="sm" />
              </li>
            ))}
          </ul>

          <div className={styles.links}>
            <ExternalLink href={project.url} className="font-semibold text-text">
              {t.work.visit} {project.domain}
            </ExternalLink>
            {project.links?.map((l) => (
              <ExternalLink key={l.url} href={l.url} className="text-text-2">
                {l.label[language]}
              </ExternalLink>
            ))}
          </div>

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

          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-describedby={headingId}
            className={styles.toggle}
            onClick={() => {
              setOpen((o) => !o)
              hover.hide()
            }}
          >
            <Plus
              size={16}
              weight="bold"
              aria-hidden
              className={cn(
                "transition-[rotate] duration-[var(--dur-3)] ease-[var(--ease-out)] motion-reduce:transition-none",
                open && "rotate-45",
              )}
            />
            {open ? t.work.close : t.work.open}
          </button>
        </div>
      </article>

      <div id={panelId} className="expand" data-open={open} inert={!open}>
        <div>
          <div className={cn("expand-inner", styles.panel)}>
            <BrowserFrame project={project} />
            <div>
              <p className="mb-1 text-meta text-text-3">{t.work.operated}</p>
              <p className="text-small text-text-2 text-pretty">{project.operated[language]}</p>
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}

export function Work() {
  const { language, t } = useLanguage()
  const hover = useHoverPreview()
  const es = language === "es"
  const [technology, setTechnology] = useState("")
  const selectRef = useRef<HTMLSelectElement>(null)
  const matches = projects.map((project) => !technology || project.stack.includes(technology))
  const count = matches.filter(Boolean).length

  return (
    <Section id="work" title={t.work.title} lede={t.work.lede}>
      <div className={styles.filters}>
        <label className="flex flex-wrap items-center gap-2">
          {es ? "Tecnología" : "Technology"}
          <select
            ref={selectRef}
            className={styles.select}
            value={technology}
            onChange={(event) => {
              hover.hide()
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
          disabled={!technology}
          className={styles.clear}
          onClick={() => {
            hover.hide()
            setTechnology("")
            selectRef.current?.focus()
          }}
        >
          {es ? "Limpiar filtro" : "Clear filter"}
        </button>
        <span role="status" aria-atomic="true" className="ml-auto font-mono text-meta">
          {es ? `${count} de ${projects.length} proyectos` : `${count} of ${projects.length} projects`}
        </span>
      </div>
      <ul className="border-b border-line">
        {projects.map((p, i) => (
          <ProjectRow key={p.domain} project={p} index={i} hidden={!matches[i]} hover={hover} />
        ))}
      </ul>
      {hover.preview}

      <Divider className="mx-auto mt-16 max-w-xs" />
      <div className="mt-12 lg:ml-[33%]">
        <h3 className={cn(c.serif, "mb-5 text-title italic text-text-2")}>{t.work.other}</h3>
        <ul className="space-y-5">
          {otherBuilds.map((p) => (
            <li key={p.url} className="max-w-[var(--measure)]">
              <ExternalLink href={p.url} className="font-semibold text-text">
                {p.name}
              </ExternalLink>
              <p className="mt-1 text-small text-text-2 text-pretty">{p.summary[language]}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
