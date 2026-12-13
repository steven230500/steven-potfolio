"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { useLanguage } from "@/lib/language-context"
import styles from "./tactics-board.module.css"


type Localized = { en: string; es: string }
type Stop = { tag: string; name: Localized }
export type TacticsLevel = {
  grid: string[]
  par: number
  brief: Localized
  source: Stop
  nodes: Stop[]
  target: Stop
}
export type Cell = readonly [number, number]
export type Refusal = "edge" | "far" | "sea" | "order" | "early"
export type MoveResult =
  | { ok: true; path: Cell[]; solved: boolean }
  | { ok: false; reason: Refusal; need?: number }

export const TACTICS_LEVELS: TacticsLevel[] = [
  {
    grid: ["###...", ".D###.", "#..#.S", "3.....", "...#.1", "...#2."],
    par: 15,
    brief: {
      en: "A resident reports a leak. Route it through the API, store it, queue it and reach the staff app.",
      es: "Un residente reporta una fuga. Llévala por la API, guárdala, encólala y llega a la app del personal.",
    },
    source: { tag: "App", name: { en: "Resident app · Flutter", es: "App de residentes · Flutter" } },
    nodes: [
      { tag: "Go", name: { en: "Go API", es: "API en Go" } },
      { tag: "PG", name: { en: "PostgreSQL", es: "PostgreSQL" } },
      { tag: "MQ", name: { en: "RabbitMQ queue", es: "Cola RabbitMQ" } },
    ],
    target: { tag: "Staff", name: { en: "Staff app", es: "App del personal" } },
  },
  {
    grid: ["S#.#..", ".#.##.", ".1...3", "..#.2.", ".D....", "..###."],
    par: 15,
    brief: {
      en: "An agency sells a day trip. Pass the gateway, book it in the API, collect the payment and issue the boarding QR.",
      es: "Una agencia vende un pasadía. Cruza el gateway, resérvalo en la API, cobra el pago y emite el QR de abordaje.",
    },
    source: { tag: "Sale", name: { en: "Agency sale", es: "Venta de la agencia" } },
    nodes: [
      { tag: "GW", name: { en: "KrakenD gateway", es: "Gateway KrakenD" } },
      { tag: "Go", name: { en: "Go API", es: "API en Go" } },
      { tag: "Pay", name: { en: "Wompi payment", es: "Pago con Wompi" } },
    ],
    target: { tag: "QR", name: { en: "Boarding QR", es: "QR de abordaje" } },
  },
  {
    grid: ["#....S", "....1#", "..#...", "...#.#", "....D.", "#.2#.."],
    par: 13,
    brief: {
      en: "Sunday service starts. Ask the API for the song, read it from the library and project it on the screen.",
      es: "Empieza el servicio. Pide la canción a la API, léela de la biblioteca y proyéctala en la pantalla.",
    },
    source: { tag: "App", name: { en: "Desktop app · Flutter", es: "App de escritorio · Flutter" } },
    nodes: [
      { tag: "Go", name: { en: "Go API", es: "API en Go" } },
      { tag: "PG", name: { en: "Song library · PostgreSQL", es: "Biblioteca · PostgreSQL" } },
    ],
    target: { tag: "Live", name: { en: "Church screen", es: "Pantalla de la iglesia" } },
  },
  {
    grid: [".#....", "##.#2.", ".#..S.", "###1..", "..3.D.", "......"],
    par: 20,
    brief: {
      en: "Someone books a pastoral appointment. Cross the proxy, run the server action, save it and send the confirmation.",
      es: "Alguien agenda una cita pastoral. Cruza el proxy, ejecuta la acción del servidor, guárdala y envía la confirmación.",
    },
    source: { tag: "Form", name: { en: "Appointment form", es: "Formulario de citas" } },
    nodes: [
      { tag: "TLS", name: { en: "Caddy proxy", es: "Proxy Caddy" } },
      { tag: "Next", name: { en: "Next.js server action", es: "Acción de servidor Next.js" } },
      { tag: "PG", name: { en: "PostgreSQL · Drizzle", es: "PostgreSQL · Drizzle" } },
    ],
    target: { tag: "Mail", name: { en: "Resend email", es: "Correo con Resend" } },
  },
  {
    grid: ["#.#...", "S..#.#", ".#....", "##2...", "...1..", "D#...."],
    par: 14,
    brief: {
      en: "A patient asks for an appointment. The static page calls the PHP proxy, which holds the token, then reaches the appointments API.",
      es: "Un paciente pide una cita. La página estática llama al proxy PHP, que guarda el token, y llega a la API de citas.",
    },
    source: { tag: "User", name: { en: "Patient’s browser", es: "Navegador del paciente" } },
    nodes: [
      { tag: "HTML", name: { en: "Static export · FTP", es: "Export estático · FTP" } },
      { tag: "PHP", name: { en: "PHP proxy · token", es: "Proxy PHP · token" } },
    ],
    target: { tag: "API", name: { en: "Appointments API", es: "API de citas" } },
  },
  {
    grid: [".#S#..", "#..D#.", ".....#", "#..1..", "#2....", "......"],
    par: 16,
    brief: {
      en: "A new guide route is ready. Push it, let CI build the image, publish it to the registry and deploy to the droplet.",
      es: "Hay una ruta nueva para la guía. Haz push, deja que CI construya la imagen, publícala en el registro y despliega al droplet.",
    },
    source: { tag: "Push", name: { en: "git push", es: "git push" } },
    nodes: [
      { tag: "CI", name: { en: "GitHub Actions", es: "GitHub Actions" } },
      { tag: "GHCR", name: { en: "Container registry", es: "Registro de contenedores" } },
    ],
    target: { tag: "VPS", name: { en: "Droplet", es: "Droplet" } },
  },
  {
    grid: [".#....", "D.1...", "#.#.S#", ".....#", "2..#.#", ".....#"],
    par: 17,
    brief: {
      en: "A visitor looks for help, anonymously. Terminate HTTPS at Caddy, hand off to the container and serve the site.",
      es: "Alguien busca ayuda, de forma anónima. Termina el HTTPS en Caddy, pasa al contenedor y sirve el sitio.",
    },
    source: { tag: "Visit", name: { en: "Anonymous visitor", es: "Visitante anónimo" } },
    nodes: [
      { tag: "TLS", name: { en: "Caddy · HTTPS", es: "Caddy · HTTPS" } },
      { tag: "Box", name: { en: "Docker container", es: "Contenedor Docker" } },
    ],
    target: { tag: "Site", name: { en: "Next.js site", es: "Sitio Next.js" } },
  },
]

export function findCell(grid: string[], mark: string): Cell {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(mark)
    if (c >= 0) return [r, c]
  }
  throw new Error(`Missing ${mark}`)
}

export function reached(grid: string[], path: readonly Cell[]): number {
  return path.filter(([r, c]) => /[1-9]/.test(grid[r][c])).length
}

export function tryMove(level: TacticsLevel, path: readonly Cell[], r: number, c: number): MoveResult {
  const { grid } = level
  const [hr, hc] = path[path.length - 1]
  if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return { ok: false, reason: "edge" }
  if (Math.abs(hr - r) + Math.abs(hc - c) !== 1) return { ok: false, reason: "far" }
  const mark = grid[r][c]
  if (mark === "#") return { ok: false, reason: "sea" }
  const done = reached(grid, path)
  if (/[1-9]/.test(mark) && Number(mark) !== done + 1) return { ok: false, reason: "order", need: done }
  if (mark === "D" && done < level.nodes.length) return { ok: false, reason: "early", need: done }
  return { ok: true, path: [...path, [r, c]], solved: mark === "D" }
}


const copy = {
  en: {
    board: "Route puzzle board",
    directions: "Move along the route",
    hops: "Hops",
    par: "best",
    next: "Next",
    done: "Route complete",
    undo: "Undo",
    reset: "Reset",
    how: "How to play",
    help: "Start at the glowing tile and lay a route through each numbered system in order, then reach the destination. Tap a neighbouring tile to extend it, or an earlier tile on the route to step back. The sea and used tiles block the way.",
    keys: "Keyboard: focus the board. ↑ moves ↗, → moves ↘, ↓ moves ↙, ← moves ↖. Moving back onto the previous tile undoes. Backspace undoes, R resets.",
    row: (r: number, c: number) => `Row ${r}, column ${c}`,
    away: (dr: number, dc: number) =>
      [
        dr ? `${Math.abs(dr)} ${dr > 0 ? "down" : "up"}` : "",
        dc ? `${Math.abs(dc)} ${dc > 0 ? "right" : "left"}` : "",
      ].filter(Boolean).join(", "),
    sea: "Sea there. Find another way.",
    edge: "Edge of the map.",
    far: "Pick a tile next to the end of the route.",
    order: (name: string) => `Not yet: visit ${name} first.`,
    early: (name: string) => `The destination is still closed: visit ${name} first.`,
    locked: "Route complete. Reset to play again.",
    solved: (hops: number, par: number) =>
      hops === par ? `Route complete in ${hops} hops: the shortest route.` : `Route complete in ${hops} hops. The shortest takes ${par}.`,
    back: "Stepped back.",
    cleared: "Route cleared.",
    sea_row: (row: number, cols: number[]) => `Row ${row}: sea at column${cols.length > 1 ? "s" : ""} ${cols.join(", ")}.`,
    layout: (rows: number, cols: number) => `The map has ${rows} rows and ${cols} columns.`,
  },
  es: {
    board: "Tablero del acertijo de rutas",
    directions: "Moverse por la ruta",
    hops: "Saltos",
    par: "mejor",
    next: "Sigue",
    done: "Ruta completa",
    undo: "Deshacer",
    reset: "Reiniciar",
    how: "Cómo se juega",
    help: "Empieza en la casilla que brilla y traza una ruta por cada sistema numerado, en orden, hasta el destino. Toca una casilla vecina para avanzar o una casilla anterior de la ruta para retroceder. El mar y las casillas usadas cierran el paso.",
    keys: "Teclado: enfoca el tablero. ↑ va ↗, → va ↘, ↓ va ↙, ← va ↖. Volver a la casilla anterior deshace. Retroceso deshace, R reinicia.",
    row: (r: number, c: number) => `Fila ${r}, columna ${c}`,
    away: (dr: number, dc: number) =>
      [
        dr ? `${Math.abs(dr)} ${dr > 0 ? "abajo" : "arriba"}` : "",
        dc ? `${Math.abs(dc)} a la ${dc > 0 ? "derecha" : "izquierda"}` : "",
      ].filter(Boolean).join(", "),
    sea: "Ahí hay mar. Busca otro camino.",
    edge: "Borde del mapa.",
    far: "Elige una casilla junto al final de la ruta.",
    order: (name: string) => `Todavía no: primero visita ${name}.`,
    early: (name: string) => `El destino sigue cerrado: primero visita ${name}.`,
    locked: "Ruta completa. Reinicia para jugar de nuevo.",
    solved: (hops: number, par: number) =>
      hops === par ? `Ruta completa en ${hops} saltos: la más corta.` : `Ruta completa en ${hops} saltos. La más corta usa ${par}.`,
    back: "Retrocediste.",
    cleared: "Ruta borrada.",
    sea_row: (row: number, cols: number[]) => `Fila ${row}: mar en la${cols.length > 1 ? "s" : ""} columna${cols.length > 1 ? "s" : ""} ${cols.join(", ")}.`,
    layout: (rows: number, cols: number) => `El mapa tiene ${rows} filas y ${cols} columnas.`,
  },
}

type BoardProps = {
  projectIndex: number
  onSolved: () => void
  play: (cue: "select" | "back") => void
}

const HALF_W = 50
const HALF_H = 25
const DEPTH = 16
const at = (r: number, c: number) => ({ x: (c - r) * HALF_W, y: (c + r) * HALF_H })
const diamond = (x: number, y: number, w = HALF_W, h = HALF_H) => `${x},${y - h} ${x + w},${y} ${x},${y + h} ${x - w},${y}`
const DIRECTIONS = [
  { key: "ArrowLeft", step: [0, -1], icon: "↖", en: "Move up left", es: "Mover arriba a la izquierda" },
  { key: "ArrowUp", step: [-1, 0], icon: "↗", en: "Move up right", es: "Mover arriba a la derecha" },
  { key: "ArrowDown", step: [1, 0], icon: "↙", en: "Move down left", es: "Mover abajo a la izquierda" },
  { key: "ArrowRight", step: [0, 1], icon: "↘", en: "Move down right", es: "Mover abajo a la derecha" },
] as const

export function TacticsBoard({ projectIndex, onSolved, play }: BoardProps) {
  const { language } = useLanguage()
  const t = copy[language]
  const level = TACTICS_LEVELS[((projectIndex % TACTICS_LEVELS.length) + TACTICS_LEVELS.length) % TACTICS_LEVELS.length]
  const { grid } = level
  const start = findCell(grid, "S")
  const [path, setPath] = useState<Cell[]>([start])
  const [solved, setSolved] = useState(false)
  const [message, setMessage] = useState("")
  const [denied, setDenied] = useState<{ cell: Cell; nonce: number } | null>(null)
  const ids = useId()
  const reported = useRef(false)

  const rows = grid.length
  const cols = grid[0].length
  const done = reached(grid, path)
  const head = path[path.length - 1]
  const hops = path.length - 1
  const onPath = (r: number, c: number) => path.findIndex(([pr, pc]) => pr === r && pc === c)
  const stops = [level.source, ...level.nodes, level.target]
  const nextStop = done < level.nodes.length ? level.nodes[done] : level.target

  const stopAt = (r: number, c: number): Stop | null => {
    const mark = grid[r][c]
    if (mark === "S") return level.source
    if (mark === "D") return level.target
    if (/[1-9]/.test(mark)) return level.nodes[Number(mark) - 1]
    return null
  }
  const place = (r: number, c: number) => stopAt(r, c)?.name[language] ?? t.row(r + 1, c + 1)
  const guide = (from: Cell, reachedCount: number) => {
    const goal = reachedCount < level.nodes.length ? level.nodes[reachedCount] : level.target
    const cell = findCell(grid, reachedCount < level.nodes.length ? String(reachedCount + 1) : "D")
    return `${t.next}: ${goal.name[language]}, ${t.away(cell[0] - from[0], cell[1] - from[1])}.`
  }

  const refuse = (cell: Cell, text: string) => {
    setDenied((d) => ({ cell, nonce: (d?.nonce ?? 0) + 1 }))
    setMessage(text)
  }

  const truncate = (length: number) => {
    const kept = path.slice(0, length)
    setPath(kept)
    setDenied(null)
    play("back")
    const end = kept[kept.length - 1]
    setMessage(
      length === 1
        ? `${t.cleared} ${guide(end, 0)}`
        : `${t.back} ${place(end[0], end[1])}. ${guide(end, reached(grid, kept))}`,
    )
  }

  const choose = (r: number, c: number) => {
    if (solved) {
      setMessage(t.locked)
      return
    }
    const index = onPath(r, c)
    if (index >= 0) {
      if (index < path.length - 1) truncate(index + 1)
      return
    }
    const move = tryMove(level, path, r, c)
    if (!move.ok) {
      const need = move.need !== undefined ? level.nodes[move.need].name[language] : ""
      const text =
        move.reason === "sea" ? t.sea
        : move.reason === "edge" ? t.edge
        : move.reason === "far" ? t.far
        : move.reason === "order" ? t.order(need)
        : t.early(need)
      refuse([r, c], text)
      return
    }
    setPath(move.path)
    setDenied(null)
    play("select")
    if (move.solved) {
      setSolved(true)
      setMessage(t.solved(move.path.length - 1, level.par))
      if (!reported.current) {
        reported.current = true
        onSolved()
      }
      return
    }
    setMessage(`${place(r, c)}. ${guide([r, c], reached(grid, move.path))}`)
  }

  const undo = () => {
    if (path.length > 1) truncate(path.length - 1)
  }
  const reset = () => {
    if (path.length === 1 && !solved) return
    setSolved(false)
    truncate(1)
  }

  const moveBy = ([dr, dc]: Cell) => choose(head[0] + dr, head[1] + dc)

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const direction = DIRECTIONS.find(({ key }) => key === event.key)
    if (direction) {
      event.preventDefault()
      moveBy(direction.step)
      return
    }
    if (event.key === "Backspace" || event.key === "Delete" || event.key.toLowerCase() === "u") {
      event.preventDefault()
      if (!solved) undo()
      return
    }
    if (event.key.toLowerCase() === "r") {
      event.preventDefault()
      reset()
    }
  }

  const cells: Cell[] = []
  for (let sum = 0; sum <= rows + cols - 2; sum++)
    for (let r = 0; r < rows; r++) {
      const c = sum - r
      if (c >= 0 && c < cols) cells.push([r, c])
    }
  const options = solved
    ? new Set<string>()
    : new Set(
        DIRECTIONS
          .map(({ step: [dr, dc] }) => [head[0] + dr, head[1] + dc] as const)
          .filter(([r, c]) => onPath(r, c) < 0 && tryMove(level, path, r, c).ok)
          .map(([r, c]) => `${r},${c}`),
      )

  const top = at(0, 0).y - HALF_H - 58
  const bottom = at(rows - 1, cols - 1).y + HALF_H + DEPTH + 8
  const left = at(rows - 1, 0).x - HALF_W - 6
  const right = at(0, cols - 1).x + HALF_W + 6
  const line = path.map(([r, c]) => {
    const p = at(r, c)
    return `${p.x},${p.y}`
  }).join(" ")
  const headPoint = at(head[0], head[1])

  const seaRows = grid
    .map((row, r) => ({ row: r + 1, cols: [...row].flatMap((m, c) => (m === "#" ? [c + 1] : [])) }))
    .filter((x) => x.cols.length)
  const stopCells = stops.map((_, i) => findCell(grid, i === 0 ? "S" : i === stops.length - 1 ? "D" : String(i)))

  return (
    <div className={styles.panel} data-solved={solved}>
      <p className={styles.brief}>{level.brief[language]}</p>

      <div className={styles.meta}>
        <p className={styles.next} aria-hidden="true">
          {solved ? (
            <span className={styles.doneLabel}>{t.done}</span>
          ) : (
            <>
              <span className={styles.metaLabel}>{t.next}</span>
              <span className={styles.badge} data-kind={done < level.nodes.length ? "node" : "target"}>
                {done < level.nodes.length ? done + 1 : "◆"}
              </span>
              {nextStop.name[language]}
            </>
          )}
        </p>
        <p className={styles.hops}>
          <span className={styles.metaLabel}>{t.hops}</span>
          <strong>{hops}</strong>
          <span className={styles.par}>
            {t.par} {level.par}
          </span>
        </p>
      </div>

      <div
        className={styles.board}
        role="application"
        aria-roledescription={language === "es" ? "tablero" : "board"}
        aria-label={`${t.board}. ${level.brief[language]}`}
        aria-describedby={`${ids}-keys ${ids}-map`}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <svg
          className={styles.svg}
          viewBox={`${left} ${top} ${right - left} ${bottom - top}`}
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter id={`${ids}-glow`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {cells.map(([r, c]) => {
            const { x, y } = at(r, c)
            const key = `${r},${c}`
            if (grid[r][c] === "#")
              return (
                <g key={key} className={styles.sea} onClick={() => choose(r, c)}>
                  <polygon points={diamond(x, y + DEPTH)} className={styles.seaTop} />
                  <path
                    d={`M${x - 22},${y + DEPTH + 2} q11,-6 22,0 t22,0`}
                    className={styles.wave}
                  />
                </g>
              )
            const index = onPath(r, c)
            const state = index >= 0 ? "route" : options.has(key) ? "option" : "open"
            return (
              <g key={key} className={styles.tile} data-state={state} onClick={() => choose(r, c)}>
                <polygon className={styles.left} points={`${x - HALF_W},${y} ${x},${y + HALF_H} ${x},${y + HALF_H + DEPTH} ${x - HALF_W},${y + DEPTH}`} />
                <polygon className={styles.right} points={`${x},${y + HALF_H} ${x + HALF_W},${y} ${x + HALF_W},${y + DEPTH} ${x},${y + HALF_H + DEPTH}`} />
                <polygon className={styles.top} points={diamond(x, y)} />
                {state === "option" && <polygon className={styles.hint} points={diamond(x, y, HALF_W - 9, HALF_H - 4.5)} />}
              </g>
            )
          })}

          {path.length > 1 && (
            <g className={styles.route}>
              <polyline points={line} className={styles.routeGlow} filter={`url(#${ids}-glow)`} />
              <polyline points={line} className={styles.routeLine} />
              <polyline points={line} className={styles.routeFlow} />
            </g>
          )}

          {denied && (
            <polygon
              key={denied.nonce}
              className={styles.denied}
              points={diamond(at(...denied.cell).x, at(...denied.cell).y + (grid[denied.cell[0]]?.[denied.cell[1]] === "#" ? DEPTH : 0))}
            />
          )}

          {!solved && (
            <g className={styles.head} transform={`translate(${headPoint.x} ${headPoint.y})`}>
              <ellipse rx="34" ry="17" className={styles.headRing} />
            </g>
          )}

          {stopCells.map(([r, c], i) => {
            const { x, y } = at(r, c)
            const kind = i === 0 ? "source" : i === stops.length - 1 ? "target" : "node"
            const lit = kind === "source" || (kind === "node" ? i <= done : solved)
            const pw = 30
            const ph = 15
            const lift = kind === "node" ? 20 : 28
            const s = stops[i]
            return (
              <g key={`stop-${i}`} className={styles.stop} data-kind={kind} data-lit={lit}>
                <polygon className={styles.stopLeft} points={`${x - pw},${y - lift} ${x},${y - lift + ph} ${x},${y + ph} ${x - pw},${y}`} />
                <polygon className={styles.stopRight} points={`${x},${y - lift + ph} ${x + pw},${y - lift} ${x + pw},${y} ${x},${y + ph}`} />
                <polygon className={styles.stopTop} points={diamond(x, y - lift, pw, ph)} />
                <text x={x} y={y - lift - 20} className={styles.tag}>
                  {s.tag}
                </text>
                {kind === "node" && (
                  <g transform={`translate(${x + 30} ${y - lift - 2})`}>
                    <circle r="11" className={styles.order} />
                    <text y="4.5" className={styles.orderText}>
                      {i}
                    </text>
                  </g>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      <ol className={styles.legend} aria-label={language === "es" ? "Paradas de la ruta" : "Route stops"}>
        {stops.map((s, i) => {
          const kind = i === 0 ? "source" : i === stops.length - 1 ? "target" : "node"
          const reachedStop = kind === "source" || (kind === "node" ? i <= done : solved)
          const [r, c] = stopCells[i]
          return (
            <li key={i} data-kind={kind} data-lit={reachedStop}>
              <span className={styles.badge} data-kind={kind} aria-hidden="true">
                {kind === "source" ? "●" : kind === "target" ? "◆" : i}
              </span>
              <span>
                {s.name[language]}
                <span className={styles.srOnly}>
                  {`, ${t.row(r + 1, c + 1).toLowerCase()}${reachedStop ? (language === "es" ? ", alcanzado" : ", reached") : ""}`}
                </span>
              </span>
            </li>
          )
        })}
      </ol>

      <div className={styles.controls} onKeyDown={onKeyDown}>
        <div className={styles.directions} role="group" aria-label={t.directions}>
          {DIRECTIONS.map((direction) => (
            <button
              key={direction.key}
              type="button"
              aria-label={direction[language]}
              aria-keyshortcuts={direction.key}
              disabled={solved}
              onClick={() => moveBy(direction.step)}
            >
              <span aria-hidden="true">{direction.icon}</span>
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={undo} disabled={solved || path.length < 2}>
            <span aria-hidden="true">↶</span> {t.undo}
          </button>
          <button type="button" onClick={reset} disabled={path.length < 2 && !solved}>
            <span aria-hidden="true">⟲</span> {t.reset}
          </button>
        </div>
      </div>

      <details className={styles.how}>
        <summary>{t.how}</summary>
        <p>{t.help}</p>
        <p id={`${ids}-keys`}>{t.keys}</p>
      </details>

      <p id={`${ids}-map`} className={styles.srOnly}>
        {t.layout(rows, cols)} {seaRows.map((x) => t.sea_row(x.row, x.cols)).join(" ")} {guide(head, done)}
      </p>

      <p className={styles.status} role="status" aria-live="polite">
        {message}
      </p>
    </div>
  )
}
