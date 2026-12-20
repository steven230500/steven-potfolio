import { useState } from "react"
import { ChevronRight } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import type { WeatherMode } from "@/lib/harbor/progress"
import styles from "./neighbor.module.css"

const projects = { agency: "Reserday", projection: "Introduce", residence: "iHabitar" }

type NeighborProps = {
  district: "pegasos" | "getsemani"
  night: boolean
  weather: WeatherMode
  onAnswer: () => void
  onTravel: (stop: keyof typeof projects) => void
}

const conversations = {
  pegasos: {
    rain: {
      es: "¡Arrímate, que está cayendo un aguacero! Mientras escampa te pico un mango con limón.",
      en: "Come in out of the rain! I’ll slice you a mango with lime while we wait it out.",
    },
    sunset: {
      es: "Mira ese cielo, del mismo color que el mango maduro. ¿Te pico uno para ver caer el sol?",
      en: "Look at that sky, the color of a ripe mango. Want me to slice one for the sunset?",
    },
    day: {
      es: "¡Mango biche con sal y limón! Ven, que aquí bajo la sombrilla sí corre brisa.",
      en: "Green mango with lime and salt! Come catch the breeze under my umbrella.",
    },
    night: {
      es: "Ya guardé la sombrilla. Me queda un mango de azúcar, de esos que se comen sobre el muelle mirando las luces.",
      en: "I’ve packed up my umbrella. One little sugar mango left, just right for watching the lights from the pier.",
    },
    choices: [
      {
        question: { es: "¿Qué llevo a la isla?", en: "What should I take to the island?" },
        answer: {
          es: "Te pico un mango pa’ la lancha. Y guarda bien el pase de Reserday, que en La Bodeguita te lo validan al subir.",
          en: "I’ll slice a mango for the ride. Keep your Reserday pass handy. They check it when you board at La Bodeguita.",
        },
        stop: "agency",
      },
      {
        question: { es: "¿Dónde consigo pasaje?", en: "Where can I get a ticket?" },
        answer: {
          es: "Busca el toldo turquesa de Reserday. Puedes reservar hasta cuatro pasajes juntos para Isla Grande.",
          en: "Look for Reserday’s turquoise awning. You can book up to four tickets together for Isla Grande.",
        },
        stop: "agency",
      },
    ],
  },
  getsemani: {
    rain: {
      es: "Guardé la guitarra bajo el alero. Escucha cómo repica la lluvia en las tejas de La Trinidad.",
      en: "I’ve tucked my guitar under the eaves. Listen to the rain drumming on the roof tiles in La Trinidad.",
    },
    sunset: {
      es: "Cuando el sol pinta de naranja la plaza, toco un bolero. ¿Te sabes el coro?",
      en: "When the sun turns the plaza orange, I play a bolero. Do you know the chorus?",
    },
    day: {
      es: "Estoy afinando aquí a la sombra, en La Trinidad. ¿Oyes ese repique entre acorde y acorde?",
      en: "I’m tuning up in the shade here in La Trinidad. Hear that tapping between chords?",
    },
    night: {
      es: "Ya se llenó la plaza. Yo pongo la guitarra y el barrio pone el coro. ¿Oyes lo que me marca el compás?",
      en: "The plaza’s full. I play guitar and the whole neighborhood sings along. Hear what’s keeping time for me?",
    },
    choices: [
      {
        question: { es: "¿Qué suena ahí?", en: "What’s that sound?" },
        answer: {
          es: "¡Una gotera en Casa Añil! Hasta el balde lleva el ritmo. En iHabitar puedes avisarle a Mantenimiento del lío en el 201.",
          en: "A leak at Indigo House! Even the bucket’s got rhythm. Use iHabitar to tell Maintenance about unit 201.",
        },
        stop: "residence",
      },
      {
        question: { es: "¿Cómo me aprendo el coro?", en: "How do I learn the chorus?" },
        answer: {
          es: "«Luz sobre el mar…» Cuando entre la batería, pon esa letra en pantalla con Introduce. ¡Ahí cantamos todos!",
          en: "“Light upon the sea…” When the drums kick in, put those lyrics on screen with Introduce. That’s where we all join in!",
        },
        stop: "projection",
      },
    ],
  },
} as const

function PixelArt({ mango }: { mango: boolean }) {
  return (
    <svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" shapeRendering="crispEdges">
      {mango ? <>
        <path fill="#65c890" d="M10 2h6v1h3v2h2v2h-6V6h-3V4h-2z" />
        <path fill="#bd733a" d="M8 2h2v3h2v4h-2V6H8z" />
        <path fill="#ed7042" d="M7 7h7v1h2v2h2v3h2v6h-2v2h-3v1H9v-1H6v-2H4v-3H3v-5h2V9h2z" />
        <path fill="#ffc54d" d="M7 7h6v2h2v4h2v5h-2v2H9v-1H6v-3H4v-5h1V9h2z" />
        <path fill="#fff1aa" d="M7 10h3v2H8v3H6v-4h1z" />
      </> : <>
        <path fill="#bd633f" d="M9 9h6v6h-2v4h-2v2H9v1H4v-2H2v-6h2v-2h4v-2h1z" />
        <path fill="#ffbc55" d="M9 9h5v5h-2v4h-2v2H4v-2H2v-4h2v-2h4v-2h1z" />
        <path fill="#432839" d="M9 12h3v3H9zM5 15h2v2h2v2H7v-2H5z" />
        <path stroke="#bf764b" strokeWidth="3" d="M12 12l8-8" />
        <path stroke="#ffedaf" d="M7 17L20 4" />
        <path fill="#ffc770" d="M18 2h4v4h-4zM3 3h4v2H4v4H1V7h2z" />
      </>}
    </svg>
  )
}

export function Neighbor({ district, night, weather, onTravel, onAnswer }: NeighborProps) {
  const { language } = useLanguage()
  const [selected, setSelected] = useState<number | null>(null)
  const conversation = conversations[district]
  const choice = selected === null ? undefined : conversation.choices[selected]
  const greeting = weather === "rain" ? conversation.rain
    : night ? conversation.night
    : weather === "sunset" ? conversation.sunset : conversation.day

  return (
    <div className={styles.conversation} lang={language}>
      <div className={styles.speech}>
        <PixelArt mango={district === "pegasos"} />
        <p aria-live="polite" aria-atomic="true">{(choice?.answer ?? greeting)[language]}</p>
      </div>
      {conversation.choices.map(({ question }, index) => (
        <button
          key={question.es}
          type="button"
          aria-pressed={selected === index}
          onClick={() => {
            if (selected !== index) onAnswer()
            setSelected(selected === index ? null : index)
          }}
        >
          {question[language]}
        </button>
      ))}
      {choice && (
        <button className={styles.travel} type="button" onClick={() => onTravel(choice.stop)}>
          {language === "es" ? "Caminar a" : "Walk to"} {projects[choice.stop]}
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
