"use client"

import { useEffect, useRef, useState } from "react"
import { projects } from "@/lib/content"
import { useLanguage } from "@/lib/language-context"
import styles from "./cartography.module.css"

const guide = projects.find((project) => project.name === "What to do Cartagena")!

type PlaceId = "bovedas" | "baluarte" | "santodomingo" | "torre" | "pegasos" | "getsemani" | "bocagrande"
type Text = { es: string; en: string }

interface Place {
  id: PlaceId
  key: string
  name: Text
  clue: Text
  x: number
  y: number
}

const start = { x: 284, y: 104 }

const places: Place[] = [
  {
    id: "torre", key: "A", x: 172, y: 118,
    name: { es: "Torre del Reloj", en: "Clock Tower" },
    clue: { es: "La puerta principal de la muralla, coronada por un reloj amarillo.", en: "The main gate in the wall, crowned by a yellow clock." },
  },
  {
    id: "santodomingo", key: "B", x: 98, y: 96,
    name: { es: "Plaza de Santo Domingo", en: "Santo Domingo Square" },
    clue: { es: "Plaza junto a la iglesia más antigua de la ciudad, donde reposa la Gorda de Botero.", en: "A square beside the city's oldest church, where Botero's reclining woman rests." },
  },
  {
    id: "bovedas", key: "C", x: 122, y: 36,
    name: { es: "Las Bóvedas", en: "Las Bóvedas" },
    clue: { es: "Veintitrés bóvedas bajo la muralla norte: fueron depósito y cárcel, hoy venden artesanías.", en: "Twenty-three vaults under the north wall: once storerooms and cells, now craft shops." },
  },
  {
    id: "baluarte", key: "D", x: 60, y: 70,
    name: { es: "Baluarte de Santo Domingo", en: "Santo Domingo Bastion" },
    clue: { es: "Un baluarte sobre el Caribe, con cañones que apuntan al atardecer.", en: "A bastion over the Caribbean, its cannons aimed at the sunset." },
  },
  {
    id: "getsemani", key: "E", x: 212, y: 150,
    name: { es: "Getsemaní", en: "Getsemaní" },
    clue: { es: "Barrio de murales y balcones; su Plaza de la Trinidad se llena al caer el sol.", en: "A barrio of murals and balconies; its Plaza de la Trinidad fills up at sundown." },
  },
  {
    id: "pegasos", key: "F", x: 148, y: 156,
    name: { es: "Muelle de los Pegasos", en: "Pegasos Pier" },
    clue: { es: "Dos caballos alados vigilan el muelle donde atracan las lanchas de la bahía.", en: "Two winged horses guard the pier where the bay's launches dock." },
  },
  {
    id: "bocagrande", key: "G", x: 32, y: 202,
    name: { es: "Bocagrande", en: "Bocagrande" },
    clue: { es: "Península de torres y playa al otro lado de la bahía.", en: "A peninsula of towers and beach across the bay." },
  },
]

const byId = Object.fromEntries(places.map((place) => [place.id, place])) as Record<PlaceId, Place>

export const cartographyRoutes: PlaceId[][] = [
  ["getsemani", "pegasos", "torre", "santodomingo"],
  ["torre", "bovedas", "baluarte", "bocagrande"],
  ["pegasos", "santodomingo", "baluarte", "bovedas"],
]

type Message = { kind: "ok" | "miss" | "hint"; text: string } | null

const roofs: [number, number][] = [
  [84, 44], [100, 52], [140, 48], [160, 60], [72, 104], [88, 116], [116, 84], [132, 104],
  [148, 72], [164, 92], [108, 120], [76, 60], [184, 124], [196, 136], [228, 132], [188, 164],
  [224, 164], [204, 172], [232, 148],
]

const waves: [number, number][] = [
  [16, 40], [28, 88], [12, 128], [40, 150], [204, 24], [244, 30], [92, 188], [124, 212],
  [168, 200], [196, 222], [72, 224], [232, 200], [280, 20], [20, 16],
]

const towers: [number, number, number][] = [[18, 186, 14], [28, 196, 20], [38, 206, 12], [28, 220, 16]]

function ChartMap({
  path, target, active, onPick, label, es,
}: {
  es: boolean
  path: PlaceId[]
  target: PlaceId | null
  active: PlaceId | null
  onPick: (id: PlaceId) => void
  label: string
}) {
  const points = [start, ...path.map((id) => byId[id])]

  return (
    <svg className={styles.map} viewBox="0 0 320 240" role="img" aria-label={label}>
      <defs>
        <pattern id="carto-grain" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect x="1" y="3" width="1" height="1" fill="#7a5a32" opacity=".18" />
          <rect x="5" y="6" width="1" height="1" fill="#7a5a32" opacity=".14" />
          <rect x="6" y="1" width="1" height="1" fill="#fff6d8" opacity=".4" />
        </pattern>
      </defs>
      <g shapeRendering="crispEdges">
        <rect width="320" height="240" fill="#5b3a1e" />
        <rect x="4" y="4" width="312" height="232" fill="#a9c2ac" />
        <rect x="4" y="4" width="312" height="232" fill="url(#carto-grain)" />
        <g stroke="#4a2f1a" strokeWidth="1" opacity=".13">
          {[40, 80, 120, 160, 200, 240, 280].map((x) => <path key={"v" + x} d={`M${x} 4V236`} />)}
          {[40, 80, 120, 160, 200].map((y) => <path key={"h" + y} d={`M4 ${y}H316`} />)}
        </g>
        <g fill="none" stroke="#557e74" strokeWidth="2">
          {waves.map(([x, y]) => <path key={x + "-" + y} d={`M${x} ${y}h4v-2h4v2h4`} />)}
        </g>

        <g fill="#ecdaa7" stroke="#6b4a2b" strokeWidth="2">
          <path d="M176 112H240V180H216V188H168V172H156V148H176Z" />
          <path d="M252 52H272V44H316V236H264V204H252Z" />
          <path d="M12 168H28V176H44V184H52V196H44V236H24V212H12Z" />
          <path d="M140 140H160V164H140Z" fill="#b08551" />
        </g>
        <rect x="252" y="52" width="64" height="184" fill="url(#carto-grain)" />
        <g fill="#cfb27a">
          <path d="M268 72H308V140H268Z" />
          <path d="M260 150H312V158H260Z" opacity=".6" />
        </g>
        <path d="M240 118H252V126H240Z" fill="#8a5a33" />

        <path
          d="M60 36H76V28H176V44H188V112H180V128H124V136H76V124H64V112H56V44H60Z"
          fill="#f0e0b2" stroke="#7a4a26" strokeWidth="4"
        />
        <path d="M60 36H76V28H176V44H188V112H180V128H124V136H76V124H64V112H56V44H60Z" fill="url(#carto-grain)" />
        <g fill="#7a4a26">
          {[[52, 40], [72, 24], [172, 24], [184, 40], [184, 108], [176, 124], [120, 132], [72, 132], [60, 120], [52, 108]].map(([x, y]) => (
            <rect key={x + "-" + y} x={x} y={y} width="8" height="8" />
          ))}
        </g>
        <g fill="#b5553a">
          {roofs.map(([x, y]) => <rect key={x + "-" + y} x={x} y={y} width="6" height="4" />)}
        </g>
        <g fill="#d9cdb4" stroke="#4a2f1a" strokeWidth="1">
          {towers.map(([x, y, h]) => <rect key={x + "-" + y} x={x - 3} y={y - h + 6} width="6" height={h} />)}
        </g>

        <g stroke="#4a2f1a" strokeWidth="1.5">
          <path d="M270 116H300V122H270Z" fill="#c69b62" />
          <path d="M274 108H296V116H274Z" fill="#d4ad73" />
          <path d="M278 100H292V108H278Z" fill="#e0be86" />
          <path d="M283 88V100" fill="none" />
        </g>
        <path d="M284 88H292V92H284Z" fill="#a5281b" />

        <g transform="translate(92 76)" fill="#e0be86" stroke="#4a2f1a" strokeWidth="1">
          <path d="M0 0H4V-6H8V0H10V6H0Z" />
        </g>
        <g transform="translate(168 104)" fill="#f2c94c" stroke="#4a2f1a" strokeWidth="1">
          <path d="M0 0H8V10H0Z" />
          <path d="M2 -4H6V0H2Z" />
        </g>

        <g transform="translate(112 214)" fill="#6b4a2b">
          <path d="M8 0H10V6H8Z" />
          <path d="M0 8H6V10H0Z" />
          <path d="M12 8H18V10H12Z" />
          <path d="M8 12H10V18H8Z" />
          <path d="M7 7H11V11H7Z" fill="#a5281b" />
        </g>
        <g transform="translate(20 52)">
          <path d="M2 10H18L15 14H5Z" fill="#6b4a2b" />
          <path d="M10 0V10" stroke="#4a2f1a" strokeWidth="1.5" />
          <path d="M11 1H17L11 9Z" fill="#fff4d9" />
        </g>
      </g>

      <g className={styles.ink} fontFamily="Georgia, serif" fontStyle="italic" fill="#4a2f1a">
        <text x="10" y="30" fontSize="9">{es ? "Mar Caribe" : "Caribbean Sea"}</text>
        <text x="72" y="176" fontSize="9">{es ? "Bahía" : "Bay"}</text>
      </g>

      <g className={styles.route} fill="none" stroke="#a5281b" strokeWidth="3" strokeLinecap="square" strokeDasharray="6 4">
        {points.slice(1).map((point, index) => {
          const from = points[index]
          return <path key={path.slice(0, index + 1).join(">")} d={`M${from.x} ${from.y}L${point.x} ${point.y}`} />
        })}
      </g>

      <g shapeRendering="crispEdges">
        <rect x={start.x - 6} y={start.y - 6} width="12" height="12" fill="#a5281b" stroke="#fff4d9" strokeWidth="2" />
        {places.map((place) => {
          const visited = path.includes(place.id)
          const classes = [
            styles.marker,
            visited ? styles.visited : "",
            target === place.id ? styles.hinted : "",
            active === place.id ? styles.active : "",
          ].join(" ")
          return (
            <g
              key={place.id}
              className={classes}
              transform={`translate(${place.x} ${place.y})`}
              onClick={() => onPick(place.id)}
            >
              <rect className={styles.hit} x="-14" y="-14" width="28" height="28" fill="transparent" />
              <rect className={styles.ring} x="-11" y="-11" width="22" height="22" fill="none" strokeWidth="2" />
              <rect className={styles.pin} x="-7" y="-7" width="14" height="14" strokeWidth="2" />
              <text y="4" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="ui-monospace, monospace" shapeRendering="auto">
                {visited ? "×" : place.key}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export function Cartography({ onComplete }: { onComplete: () => void }) {
  const { language } = useLanguage()
  const es = language === "es"
  const [round, setRound] = useState(0)
  const [path, setPath] = useState<PlaceId[]>([])
  const [misses, setMisses] = useState(0)
  const [message, setMessage] = useState<Message>(null)
  const [active, setActive] = useState<PlaceId | null>(null)
  const completed = useRef(false)
  const resultRef = useRef<HTMLDivElement>(null)
  const clueRef = useRef<HTMLDivElement>(null)
  const restarted = useRef(false)

  const route = cartographyRoutes[round % cartographyRoutes.length]
  const done = path.length === route.length
  const next = done ? null : byId[route[path.length]]

  useEffect(() => {
    if (done) resultRef.current?.focus()
  }, [done])

  useEffect(() => {
    if (restarted.current) {
      restarted.current = false
      clueRef.current?.focus()
    }
  }, [round])

  function pick(id: PlaceId) {
    if (!next) return
    const place = byId[id]
    if (path.includes(id)) {
      setMessage({ kind: "miss", text: es ? `${place.name.es} ya está en la ruta.` : `${place.name.en} is already on the route.` })
      return
    }
    if (id === next.id) {
      const nextPath = [...path, id]
      setPath(nextPath)
      setMisses(0)
      setMessage({
        kind: "ok",
        text: es
          ? `Correcto: ${place.name.es}. Parada ${nextPath.length} de ${route.length} trazada.`
          : `Correct: ${place.name.en}. Stop ${nextPath.length} of ${route.length} charted.`,
      })
      if (nextPath.length === route.length && !completed.current) {
        completed.current = true
        onComplete()
      }
      return
    }
    const count = misses + 1
    setMisses(count)
    setMessage(count >= 2
      ? { kind: "hint", text: es ? `Tampoco es ${place.name.es}. Pista: busca la marca ${next.key}, que parpadea en el mapa.` : `Not ${place.name.en} either. Hint: look for mark ${next.key}, blinking on the map.` }
      : { kind: "miss", text: es ? `${place.name.es} no encaja con la pista. Vuelve a leerla.` : `${place.name.en} doesn't match the clue. Read it again.` })
  }

  function restart() {
    restarted.current = true
    setRound(round + 1)
    setPath([])
    setMisses(0)
    setMessage(null)
  }

  const routeNames = ["San Felipe", ...path.map((id) => byId[id].name[language])].join(" → ")
  const mapLabel = es
    ? `Mapa de Cartagena en pergamino. Ruta trazada: ${routeNames}.`
    : `Parchment map of Cartagena. Charted route: ${routeNames}.`

  return (
    <div className={styles.cartography} lang={language} data-testid="cartography">
      <p className={styles.notice}>
        {es
          ? "Sala de mapas del Castillo de San Felipe. Lee cada pista y elige el lugar para trazar la ruta desde el castillo."
          : "Map room of Castillo de San Felipe. Read each clue and choose the place to chart the route from the castle."}
      </p>

      <div className={styles.frame}>
        <ChartMap
          es={es}
          path={path}
          target={misses >= 2 && next ? next.id : null}
          active={active}
          onPick={pick}
          label={mapLabel}
        />
      </div>

      {next ? (
        <div className={styles.clue} ref={clueRef} tabIndex={-1} data-testid="cartography-clue" data-answer={next.id}>
          <span>{es ? `Pista ${path.length + 1} de ${route.length}` : `Clue ${path.length + 1} of ${route.length}`}</span>
          <p>{next.clue[language]}</p>
        </div>
      ) : (
        <div className={styles.result} ref={resultRef} tabIndex={-1} data-testid="cartography-result">
          <strong className={styles.stamp}>{es ? "✓ Ruta trazada" : "✓ Route charted"}</strong>
          <p>
            {guide.summary[language]}
          </p>
          <ul className={styles.stack} aria-label={es ? "Tecnologías" : "Stack"}>
            {guide.stack.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className={styles.about}>
            <a href={guide.url} target="_blank" rel="noopener noreferrer">
              {guide.domain} <span aria-hidden="true">↗</span>
            </a>{" "}
            {guide.operated[language]}
          </p>
        </div>
      )}

      <p className={`${styles.status} ${message ? styles[message.kind] : ""}`} role="status" aria-atomic="true" data-testid="cartography-status">
        {message?.text}
      </p>

      {next ? (
        <div className={styles.places} role="group" aria-label={es ? "Lugares del mapa" : "Places on the map"}>
          {places.map((place) => {
            const visited = path.includes(place.id)
            return (
              <button
                key={place.id}
                type="button"
                className={styles.place}
                data-testid={`cartography-place-${place.id}`}
                aria-disabled={visited || undefined}
                onClick={() => pick(place.id)}
                onFocus={() => setActive(place.id)}
                onBlur={() => setActive(null)}
                onMouseEnter={() => setActive(place.id)}
                onMouseLeave={() => setActive(null)}
              >
                <b aria-hidden="true">{visited ? "×" : place.key}</b>
                <span>
                  {place.name[language]}
                  {visited ? <span className={styles.hidden}>{es ? " (ya en la ruta)" : " (already on the route)"}</span> : null}
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <button type="button" className={styles.action} onClick={restart} data-testid="cartography-restart">
          {es ? "Trazar otra ruta" : "Chart another route"}
        </button>
      )}
    </div>
  )
}
