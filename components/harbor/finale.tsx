import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/lib/language-context"
import styles from "./finale.module.css"

const signal = ["short", "long", "long", "short"] as const

function Bay({ lights }: { lights: number }) {
  const lit = lights === signal.length
  return (
    <svg className={styles.bay} viewBox="0 0 160 64" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#18274a" d="M0 0h160v64H0z" />
      <path fill="#39426a" d="M0 26h18v-2h16v3h32v-2h48v-3h46v30H0z" />
      <path fill="#99627b" d="M0 36h30v-2h44v-3h35v3h51v15H0z" />
      <path fill="#f39b76" d="M0 40h160v7H0z" />
      <path fill="#fff3bc" d="M12 9h1v1h-1zM23 19h2v1h-2zM62 7h1v1h-1zM79 19h1v1h-1zM112 8h1v1h-1zM151 15h1v1h-1zM92 10h1v2h2v1h-2v2h-1v-2h-2v-1h2zM132 5h3v2h-2v6h2v2h5v2h-2v1h-7v-2h-2v-2h-1V9h2V7h2z" />
      {/* Bocagrande skyline */}
      <path fill="#293450" d="M0 35h7v3h9v4h54v-3h9v-3h4v5h17v-4h8v-6h5v8h4V28h6v7h4V24h6v16h3V30h5v-9h6v14h4v-7h6v10h3v10H0z" />
      <path fill="#ffce83" d="M110 33h1v3h-1zM118 30h3v1h-3zM129 27h2v1h-2zM129 30h2v1h-2zM142 24h1v5h-1zM144 32h2v1h-2zM153 30h2v1h-2zM81 38h1v1h-1z" />
      <path fill="#17516a" d="M0 46h160v18H0z" />
      <path fill="#398497" d="M0 46h160v1H0zM69 51h11v1H69zM112 55h14v1h-14zM83 60h22v1H83zM142 50h18v1h-18zM59 57h9v1h-9z" />
      <path fill="#ffb579" d="M127 46h6v1h-6zM125 49h9v1h-9zM129 52h3v1h-3zM142 48h5v1h-5zM140 53h6v1h-6zM144 57h5v1h-5z" />
      <path fill="#0b2231" d="M0 46h15v-3h10v-3h26v5h7v5h6v5h7v4h7v5H0zM86 50h20v2h-3v2H89v-2h-3zM96 34h1v16h-1z" />
      <path fill="#ffe5bb" d="M95 36v12H85v-2h2v-2h2v-2h2v-2h2v-4zM98 39v9h6v-2h-2v-3h-2v-4z" />
      <path fill="#35665c" d="M0 45h13v-3h12v-2h26v6h7v3H39v-2H16v3H0z" />
      <path fill="#f8dfaf" d="M33 19h12v12h2v12h2v4H29v-4h2V31h2z" />
      <path fill="#b17c78" d="M33 19h4v28h-8v-4h2V31h2z" />
      <path fill="#cf5041" d="M33 24h12v5H33zM31 36h16v5H31zM30 11h3V9h3V7h6v2h3v2h3v2H30z" />
      <path fill="#101b33" d="M38 3h2v4h-2zM32 13h14v6h3v2H29v-2h3z" />
      {signal.map((_, i) => (
        <rect key={i} x="39" y={42 - i * 6} width="3" height="4" fill={i < lights ? "#fff48d" : "#162c48"} />
      ))}
      <path fill={lit ? "#fffbc1" : "#49718a"} d="M34 13h4v6h-4zM40 13h4v6h-4z" />
      {lit && (
        <g className={styles.beam}>
          <path fill="#ffe18a" opacity=".45" d="M44 14 160 2v33L44 18zM34 14 0 9v16l34-7z" />
          <path fill="#fff9bd" d="M36 12h6v1h2v6H34v-6h2zM74 48h9v1h-9zM76 55h14v1H76zM100 57h11v1h-11z" />
        </g>
      )}
    </svg>
  )
}

export function Finale({ won, onWin }: { won: boolean; onWin: () => void }) {
  const { language } = useLanguage()
  const es = language === "es"
  const [step, setStep] = useState(0)
  const [missed, setMissed] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (won && step === signal.length) heading.current?.focus()
  }, [won, step])

  const labels = es ? { short: "Corto", long: "Largo" } : { short: "Short", long: "Long" }

  function flash(pulse: (typeof signal)[number]) {
    const match = pulse === signal[step]
    setMissed(!match)
    setStep(match ? step + 1 : 0)
    if (match && step + 1 === signal.length) onWin()
  }

  return (
    <div className={styles.finale} data-finale={won ? "lit" : "dark"}>
      <Bay lights={won ? signal.length : step} />
      {won ? (
        <>
          <h3 ref={heading} tabIndex={-1}>{es ? "La bahía está iluminada" : "The bay is alight"}</h3>
          <p>{es
            ? "Soy Steven, desarrollador full stack. En FALP construí y mantuve Mi FALP y EduCancer, dos apps de salud hechas con React Native y Flutter."
            : "I’m Steven, a full-stack developer. At FALP I built and maintained Mi FALP and EduCancer, two health apps using React Native and Flutter."}</p>
          <p>{es
            ? "También soy cofundador de iHabitar. Allí integré JEV para que los residentes puedan hacer preguntas con sus propias palabras y recibir respuestas del centro de ayuda."
            : "I also co-founded iHabitar. I integrated JEV so residents can ask questions in their own words and get answers from the help center."}</p>
          <Link href="/#contact">{es ? "Hablemos" : "Let’s talk"}</Link>
        </>
      ) : (
        <>
          <p>{es
            ? "Repite la señal del barco para encender el faro de la bahía de Cartagena. Pulsa una vez por destello."
            : "Repeat the boat’s signal to light the Cartagena Bay lighthouse. Press once per flash."}</p>
          <ol className={styles.signal} role="list">
            {signal.map((pulse, i) => (
              <li key={i} data-done={i < step} aria-current={i === step ? "step" : undefined}>
                <span aria-hidden="true">{i < step ? "✓" : pulse === "short" ? "●" : "━"}</span>
                {labels[pulse]}
              </li>
            ))}
          </ol>
          <div className={styles.controls}>
            {(["short", "long"] as const).map(pulse => (
              <button key={pulse} type="button" data-flash={pulse} onClick={() => flash(pulse)}>
                {labels[pulse]}
              </button>
            ))}
          </div>
          <p role="status">{missed
            ? es ? "Señal perdida. Empieza con un corto." : "Signal lost. Start with a short flash."
            : es ? `Ventanas encendidas: ${step} de 4` : `Windows lit: ${step} of 4`}</p>
        </>
      )}
    </div>
  )
}
