import { useId, useRef, useState } from "react"
import { flushSync } from "react-dom"
import type { District } from "@/lib/harbor/plaza"
import { useLanguage } from "@/lib/language-context"
import styles from "./legends.module.css"

type Tale = {
  place: string
  question: string
  choices: [string, string, string]
  hint: string
  title: string
  story: string
}

const tales: Record<District, { answer: number; es: Tale; en: Tale }> = {
  pegasos: {
    answer: 1,
    es: {
      place: "Los Pegasos",
      question: "Tengo cascos y alas. Veo zarpar las lanchas sin moverme del muelle. ¿Quién soy?",
      choices: ["Gaviota", "Pegaso", "Velero"],
      hint: "Mis cascos dejan huellas de herradura.",
      title: "La pluma de sal",
      story: "Cada diciembre, un pegaso del muelle pierde una pluma de sal. Si cae en tu lancha, vuelves a Cartagena.",
    },
    en: {
      place: "Los Pegasos",
      question: "I have hooves and wings. I watch boats leave without ever moving from the pier. What am I?",
      choices: ["Gull", "Pegasus", "Sailboat"],
      hint: "My footprints are shaped like horseshoes.",
      title: "The salt feather",
      story: "Every December, a winged horse on the pier sheds a feather of salt. If it lands in your boat, you’ll return to Cartagena.",
    },
  },
  getsemani: {
    answer: 2,
    es: {
      place: "Getsemaní",
      question: "En la plaza de la Trinidad me dan palmadas y pongo a bailar al barrio. ¿Qué soy?",
      choices: ["Maraca", "Flauta", "Tambor"],
      hint: "Tengo la piel bien tirante.",
      title: "El último golpe",
      story: "Una noche, un tamborero dejó el último golpe en un mural de Getsemaní. Desde entonces, la pared late al amanecer.",
    },
    en: {
      place: "Getsemaní",
      question: "In Plaza de la Trinidad, a few taps of the palm on me get the whole barrio dancing. What am I?",
      choices: ["Maraca", "Flute", "Drum"],
      hint: "My skin is stretched tight.",
      title: "The last beat",
      story: "One night a drummer left his last beat in a Getsemaní mural. Ever since, the wall has had a heartbeat at dawn.",
    },
  },
  sanfelipe: {
    answer: 0,
    es: {
      place: "San Felipe",
      question: "En los túneles del castillo, digo tu nombre solo si tú lo dices primero. ¿Qué soy?",
      choices: ["Eco", "Sombra", "Brisa"],
      hint: "Sueno igual que tú.",
      title: "El eco de guardia",
      story: "Un centinela de San Felipe enseñó a su eco a silbar. Todavía guía a quien se pierde bajo el cerro de San Lázaro.",
    },
    en: {
      place: "San Felipe",
      question: "In the castle tunnels, I say your name only if you say it first. What am I?",
      choices: ["Echo", "Shadow", "Breeze"],
      hint: "I sound just like you.",
      title: "The echo on watch",
      story: "A San Felipe sentry taught his echo to whistle. It still guides lost visitors out from under San Lázaro Hill.",
    },
  },
  vault: {
    answer: 1,
    es: {
      place: "Archivo",
      question: "Tengo dientes y giro en la boca del cofre que guarda los mapas. ¿Qué soy?",
      choices: ["Sello", "Llave", "Peine"],
      hint: "Encajo en la cerradura.",
      title: "La quinta calle",
      story: "A medianoche, la llave del archivo gira sola. En el mapa de Cartagena aparece una calle que lleva al fondo de la bahía.",
    },
    en: {
      place: "Archive",
      question: "I have teeth and turn in the mouth of the chest that holds the maps. What am I?",
      choices: ["Seal", "Key", "Comb"],
      hint: "I fit in the lock.",
      title: "The fifth street",
      story: "At midnight the archive key turns by itself. A street appears on the map of Cartagena, leading to the bottom of the bay.",
    },
  },
}

const stamps = {
  pegasos: (
    <>
      <path fill="#62e4d6" d="M1 16h5v1H1zM8 17h5v1H8zM15 15h4v1h-4z" />
      <path fill="#fff4d9" d="M2 3h3v2h4v2h2v2h1V5h2V3h1v2h2v2h2v3h-3V9h-1v5H7v-2H5v-2h3V9H4V7H2z" />
      <path fill="#e9aa56" d="M10 5h2v5h-2zM5 7h3v1H5zM8 8h2v1H8zM7 13h2v3H7zM13 13h2v3h-2z" />
      <path fill="#10293f" d="M15 6h1v1h-1z" />
    </>
  ),
  getsemani: (
    <>
      <path fill="#f48057" d="M4 6h12v6h-1v5H5v-5H4z" />
      <path fill="#ffda90" d="M3 4h2V3h10v1h2v4H3zM4 16h12v2H4z" />
      <path fill="#fff4d9" d="M5 4h10v2H5zM5 8h1v3H5zM6 11h1v3H6zM7 14h1v2H7zM8 11h1v3H8zM9 8h2v3H9zM11 11h1v3h-1zM12 14h1v2h-1zM13 11h1v3h-1zM14 8h1v3h-1z" />
      <path fill="#62e4d6" d="M1 9h1v2H1zM18 7h1v3h-1zM16 1h2v1h-2z" />
    </>
  ),
  sanfelipe: (
    <>
      <path fill="#ff815d" d="M9 1h6v3H9z" />
      <path fill="#ffda90" d="M8 1h1v5H8zM5 5h2v2h2V5h2v2h2V5h2v6h3v6H2v-6h3z" />
      <path fill="#bf6848" d="M5 8h10v1H5zM2 12h4v1H2zM14 12h4v1h-4zM1 16h18v2H1z" />
      <path fill="#0b2231" d="M7 18v-5h1v-2h4v2h1v5z" />
      <path fill="#62e4d6" d="M2 5h1v3H2zM17 5h1v3h-1zM9 14h2v1H9z" />
    </>
  ),
  vault: (
    <>
      <path fill="#62e4d6" d="M3 3h1v3H3zM2 4h3v1H2zM15 13h1v5h-1zM13 15h5v1h-5z" />
      <path fill="#f2ba50" fillRule="evenodd" d="M11 2h6v2h2v6h-2v2h-6v-1h-1v2H8v2h1v2H6v-1H5v2H2v-3h2v-2h2v-2h2V9h1V4h2zM13 5v3h3V5z" />
      <path fill="#fff4d9" d="M11 2h6v1h-6zM9 4h2v3H9zM4 13h2v1H4zM6 11h2v1H6zM8 9h2v1H8z" />
    </>
  ),
}

function Stamp({ id }: { id: District }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" width="40" height="40" shapeRendering="crispEdges">
      {stamps[id]}
    </svg>
  )
}

type Props = { district: District; found: District[]; onFind: () => void }

export function Legends(props: Props) {
  return <Collection key={props.district} {...props} />
}

function Collection({ district, found, onFind }: Props) {
  const { language } = useLanguage()
  const es = language === "es"
  const [review, setReview] = useState<District | null>(null)
  const [miss, setMiss] = useState<number | null>(null)
  const story = useRef<HTMLDivElement>(null)
  const firstChoice = useRef<HTMLButtonElement>(null)
  const claimed = useRef(false)
  const questionId = useId()
  const unlocked = found.includes(district)
  const selected = review && found.includes(review) ? review : unlocked ? district : null
  const tale = tales[selected ?? district][language]
  const heading = es ? "Leyendas de Cartagena" : "Cartagena legends"

  function choose(index: number) {
    if (claimed.current || unlocked) return
    if (index !== tales[district].answer) {
      setMiss(index)
      return
    }
    claimed.current = true
    flushSync(onFind)
    story.current?.focus()
  }

  return (
    <section className={styles.collection} lang={language} aria-label={heading} data-testid="legends">
      <div className={styles.shelf}>
        <strong>{heading} · {found.length}/4</strong>
        {found.map(id => {
          const book = tales[id][language]
          return (
            <button key={id} type="button" aria-label={book.place + " · " + book.title}
              aria-pressed={selected === id} data-testid={`legend-review-${id}`}
              onClick={() => setReview(id)}>
              <Stamp id={id} />
            </button>
          )
        })}
      </div>
      <div role="status" aria-atomic="true">
        {selected && (
          <div ref={story} tabIndex={-1} className={styles.story} data-testid={`legend-story-${selected}`}>
            <Stamp id={selected} />
            <div>
              <strong>{tale.place} · {tale.title}</strong>
              <p>{tale.story}</p>
            </div>
          </div>
        )}
      </div>
      {selected ? !unlocked && (
        <button type="button" data-testid="legend-back" onClick={() => {
          flushSync(() => setReview(null))
          firstChoice.current?.focus()
        }}>
          {es ? "Volver al acertijo" : "Back to the riddle"}
        </button>
      ) : (
        <div role="group" aria-labelledby={questionId}>
          <p id={questionId}><strong>{tale.place}</strong> · {tale.question}</p>
          <div className={styles.options}>
            {tale.choices.map((choice, index) => (
              <button key={index} ref={index === 0 ? firstChoice : null} type="button" data-testid={`legend-answer-${index}`}
                onClick={() => choose(index)}>{choice}</button>
            ))}
          </div>
          <p role="status" className={styles.hint} data-testid="legend-hint">
            {miss !== null && <>{tale.choices[miss]}{es ? " no. Pista: " : " isn’t it. Hint: "}{tale.hint}</>}
          </p>
        </div>
      )}
    </section>
  )
}
