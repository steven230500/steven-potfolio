"use client"

import { useEffect, useRef, useState } from "react"
import { projects } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./projection.module.css"

const introduce = projects.find((project) => project.name === "Introduce")!

type SlideId = "welcome" | "verse" | "chorus" | "patio" | "hall"
type Text = { es: string; en: string }

const slides: { id: SlideId; rank: number; label: Text; title: Text; sub?: Text; fresh?: boolean }[] = [
  { id: "welcome", rank: 0, label: { es: "Bienvenida", en: "Welcome" },
    title: { es: "¡Bienvenidos a casa!", en: "Welcome home!" }, sub: { es: "Trinidad · Getsemaní", en: "Trinidad · Getsemaní" } },
  { id: "verse", rank: 1, label: { es: "Estrofa 1", en: "Verse 1" },
    title: { es: "Como la marea vuelve a la orilla,", en: "Like the tide comes back to shore," },
    sub: { es: "vuelvo a tu luz cada mañana", en: "I return to your light each morning" } },
  { id: "chorus", rank: 2, label: { es: "Coro", en: "Chorus" },
    title: { es: "Luz sobre el mar,", en: "Light upon the sea," }, sub: { es: "guía mi andar", en: "lead the way for me" } },
  { id: "patio", rank: 3, label: { es: "Aviso: café en el patio", en: "Notice: coffee in the courtyard" },
    title: { es: "Café al final", en: "Coffee after service" }, sub: { es: "en el patio", en: "in the courtyard" } },
  { id: "hall", rank: 3, fresh: true, label: { es: "Aviso: café en el salón", en: "Notice: coffee in the hall" },
    title: { es: "Café al final", en: "Coffee after service" }, sub: { es: "en el salón", en: "in the hall" } },
]

const rounds: { target: SlideId; cue: Text }[] = [
  { target: "welcome", cue: { es: "Se abren las puertas y el pastor saluda a la gente.", en: "The doors open and the pastor greets everyone." } },
  { target: "verse", cue: { es: "La banda arranca: «Como la marea…»", en: "The band starts: “Like the tide…”" } },
  { target: "chorus", cue: { es: "Sube la batería: llega el coro.", en: "The drums build up: here comes the chorus." } },
  { target: "hall", cue: {
    es: "Cambio en vivo: empezó a llover y el café pasa del patio al salón.",
    en: "Live change: it started raining, so coffee moves from the courtyard to the hall.",
  } },
]

const slide = (id: SlideId) => slides.find((item) => item.id === id)!

function Church({ lit }: { lit: boolean }) {
  return (
    <svg className={styles.church} viewBox="0 0 64 36" aria-hidden="true" shapeRendering="crispEdges">
      <path d="M0 0h64v28H0z" fill="#f3dfb0" />
      <path d="M0 0h64v3H0z" fill="#6b3f22" />
      <path d="M0 3h64v1H0z" fill="#8a5a33" />
      <path d="M6 0h2v4H6zM20 0h2v4h-2zM42 0h2v4h-2zM56 0h2v4h-2z" fill="#4c2b16" />
      <g fill="#e9a94e">
        <path d="M2 4h4v24H2zM58 4h4v24h-4z" />
        <path d="M12 4h2v24h-2zM50 4h2v24h-2z" />
      </g>
      <path d="M2 4h1v24H2zM58 4h1v24h-1zM12 4h1v24h-1zM50 4h1v24h-1z" fill="#ffce73" />
      <g fill="#0b2231">
        <path d="M7 8h3v8H7zM54 8h3v8h-3z" />
        <path d="M8 7h1v1H8zM55 7h1v1h-1z" />
      </g>
      <g fill="#4fb6e8">
        <path d="M8 9h1v2H8zM55 9h1v2h-1z" />
      </g>
      <g fill="#ffda90">
        <path d="M8 12h1v3H8zM55 12h1v3h-1z" />
      </g>
      <path d="M7 11h3v1H7zM54 11h3v1h-3z" fill="#e0588a" />
      <path d="M17 4h30v16H17z" fill="#0b2231" />
      <path d="M18 5h28v14H18z" fill={lit ? "#123a4f" : "#1c2d36"} />
      <path d="M31 20h2v2h-2z" fill="#0b2231" />
      <path d="M25 22h14v4H25z" fill="#8a5a33" />
      <path d="M25 22h14v1H25z" fill="#fff4d9" />
      <path d="M31 22h2v4h-2z" fill="#ce6338" />
      <path d="M0 28h64v8H0z" fill="#c9a46b" />
      <path d="M0 28h64v1H0z" fill="#a88350" />
      <path d="M4 31h4v1H4zM16 33h4v1h-4zM44 31h4v1h-4zM56 33h4v1h-4z" fill="#b89260" />
      <g fill="#6b3f22">
        <path d="M6 29h22v2H6zM36 29h22v2H36zM4 33h24v2H4zM36 33h24v2H36z" />
      </g>
      <g fill="#8a5a33">
        <path d="M6 29h22v1H6zM36 29h22v1H36zM4 33h24v1H4zM36 33h24v1H36z" />
      </g>
      <g fill="#0b2231">
        <path d="M9 27h2v2H9zM15 27h2v2h-2zM22 27h2v2h-2zM39 27h2v2h-2zM47 27h2v2h-2zM53 27h2v2h-2z" />
        <path d="M7 31h2v2H7zM18 31h2v2h-2zM25 31h2v2h-2zM38 31h2v2h-2zM44 31h2v2h-2zM51 31h2v2h-2z" />
      </g>
      <g fill="#00766c">
        <path d="M14 23h4v4h-4zM46 23h4v4h-4z" />
      </g>
      <path d="M15 22h2v1h-2zM47 22h2v1h-2z" fill="#7fbf6a" />
      <path d="M30 0h4v2h-4z" fill="#1c2d36" />
      <path d="M31 2h2v1h-2z" fill={lit ? "#ffda90" : "#4d4b44"} />
      {lit && <path className={styles.beam} d="M31 3h2l12 2H19z" fill="#ffda90" opacity="0.35" />}
    </svg>
  )
}

export function Projection({ onComplete }: { onComplete: () => void }) {
  const { language } = useLanguage()
  const es = language === "es"
  const [round, setRound] = useState(0)
  const [preview, setPreview] = useState<SlideId | null>(null)
  const [live, setLive] = useState<SlideId | null>(null)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)
  const completed = useRef(false)
  const firstSlide = useRef<HTMLButtonElement>(null)
  const repeatButton = useRef<HTMLButtonElement>(null)
  const done = round >= rounds.length
  const moved = useRef(false)

  useEffect(() => {
    if (!moved.current) return
    if (done) repeatButton.current?.focus()
    else firstSlide.current?.focus()
  }, [round, done])

  const visible = slides.filter((item) => !item.fresh || round >= 3)

  function go() {
    if (done) return
    if (!preview) {
      setMessage({ text: es ? "Primero elige una diapositiva para la vista previa." : "Pick a slide for the preview first.", error: true })
      return
    }
    const { target } = rounds[round]
    if (preview !== target) {
      const picked = slide(preview)
      const text = preview === "patio" && round === 3
        ? (es ? "Ese aviso quedó viejo: con la lluvia, el café es en el salón." : "That notice is outdated: with the rain, coffee is in the hall.")
        : picked.rank < slide(target).rank
          ? (es ? "Esa ya pasó; la gente va más adelante. Lee la señal." : "That one already went by. Read the cue.")
          : (es ? "Todavía no suena eso. Lee la señal." : "That isn’t up yet. Read the cue.")
      setMessage({ text, error: true })
      return
    }
    moved.current = true
    setLive(target)
    setPreview(null)
    const next = round + 1
    setRound(next)
    const title = slide(target).label[language]
    if (next >= rounds.length) {
      setMessage({ text: es ? `Al aire: ${title}. ¡Culto proyectado sin tropiezos!` : `Live: ${title}. Service projected without a hitch!` })
      if (!completed.current) {
        completed.current = true
        onComplete()
      }
    } else {
      setMessage({ text: es ? `Al aire: ${title}. Siguiente señal: ${rounds[next].cue.es}` : `Live: ${title}. Next cue: ${rounds[next].cue.en}` })
    }
  }

  function repeat() {
    moved.current = true
    setRound(0)
    setPreview(null)
    setLive(null)
    setMessage(null)
  }

  const shown = live ? slide(live) : null

  return (
    <div className={styles.projection} lang={language} data-round={round} data-done={done || undefined} data-testid="projection">
      <p className={styles.notice}>
        {es ? "Simulación ficticia, con letras y avisos inventados." : "Fictional simulation with made-up lyrics and notices."}
      </p>

      <div className={styles.card}>
        <div className={styles.scene}>
          <Church lit={!!shown} />
          <div className={styles.screen} data-testid="projection-screen" data-live={live ?? "off"} aria-hidden="true">
            {shown ? (
              <div key={shown.id} className={styles.slide}>
                <strong>{shown.title[language]}</strong>
                {shown.sub && <span>{shown.sub[language]}</span>}
              </div>
            ) : (
              <span className={styles.off}>{es ? "Pantalla en espera" : "Screen on standby"}</span>
            )}
          </div>
        </div>

        <div className={styles.body}>
          <p className={styles.place}>
            <span>Getsemaní · {es ? "Iglesia de la Trinidad" : "Trinidad Church"}</span>
            <strong>{es ? "Cabina de proyección" : "Projection booth"}</strong>
          </p>

          {done ? (
            <p className={styles.cue} data-testid="projection-cue" data-done>
              <b>✓ {es ? "Culto completo" : "Service complete"}</b>
              {es ? "Cuatro señales, cuatro diapositivas a tiempo, incluido el cambio en vivo."
                : "Four cues, four slides on time, including the live change."}
            </p>
          ) : (
            <>
              <p className={styles.howto}>
                {es ? "1. Lee la señal. 2. Elige la diapositiva en vista previa. 3. Pulsa «Al aire»."
                  : "1. Read the cue. 2. Pick the slide for preview. 3. Press “Go live”."}
              </p>
              <p className={styles.cue} data-testid="projection-cue" data-live-change={round === 3 || undefined}>
                <b>{es ? `Señal ${round + 1} de ${rounds.length}` : `Cue ${round + 1} of ${rounds.length}`}</b>
                {rounds[round].cue[language]}
              </p>
              <fieldset className={styles.slides}>
                <legend>{es ? "Diapositivas del culto" : "Service slides"}</legend>
                <div className={styles.list}>
                  {visible.map((item, index) => (
                    <button
                      key={item.id}
                      ref={index === 0 ? firstSlide : undefined}
                      type="button"
                      aria-pressed={preview === item.id}
                      data-testid={`projection-slide-${item.id}`}
                      data-live={live === item.id || undefined}
                      onClick={() => { setPreview(item.id); setMessage(null) }}
                    >
                      <span>{item.label[language]}</span>
                      {item.fresh && <em>{es ? "nuevo" : "new"}</em>}
                      {live === item.id && <em data-onair>{es ? "al aire" : "live"}</em>}
                    </button>
                  ))}
                </div>
              </fieldset>
              <button type="button" className={styles.action} data-testid="projection-go"
                aria-disabled={!preview || undefined} onClick={go}>
                {preview
                  ? (es ? `Al aire: ${slide(preview).label.es}` : `Go live: ${slide(preview).label.en}`)
                  : (es ? "Al aire" : "Go live")}
              </button>
            </>
          )}

          <p className={styles.feedback} role="status" aria-atomic="true" data-testid="projection-feedback"
            data-error={message?.error || undefined}>
            {message?.text ?? ""}
          </p>
        </div>
      </div>

      {done && (
        <button ref={repeatButton} type="button" className={styles.action} data-testid="projection-repeat" onClick={repeat}>
          {es ? "Proyectar otro culto" : "Run another service"}
        </button>
      )}

      <p className={styles.about}>
        <a href={introduce.url} target="_blank" rel="noopener noreferrer" data-testid="projection-link">
          {introduce.name} <span aria-hidden="true">↗</span>
          <span className={styles.hidden}>{es ? " (abre en otra pestaña)" : " (opens in a new tab)"}</span>
        </a>{" "}
        {introduce.summary[language]}
      </p>
    </div>
  )
}
