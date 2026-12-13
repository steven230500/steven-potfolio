"use client"

import { useLayoutEffect, useRef } from "react"
import styles from "./traveler.module.css"

/*
 * The bay traveler, hand-placed on an 18 x 22 pixel grid. Facing right; the
 * crimson cape streams back to the left. Each character is one pixel:
 *   O outline   H hair     h hair light   S skin   s skin shade   E eye
 *   T tunic     t tunic shade   G gold    C cape   c cape shade   r cape light
 *   P trousers  B boots    b boot light
 */
const PALETTE: Record<string, string> = {
  O: "#140d0b",
  H: "#2b1b15",
  h: "#4d3124",
  S: "#e9b48c",
  s: "#b97b5a",
  E: "#140d0b",
  T: "#47523f",
  t: "#323b2e",
  G: "#e9b94a",
  C: "#b8222e",
  c: "#7c1520",
  r: "#e2473f",
  P: "#54423a",
  B: "#3d271b",
  b: "#6a4430",
}

const BODY = [
  "......O.OO.O......",
  ".....OHOHhOHOO....",
  "....OHHHhhHHHHO...",
  "...OHHHHHHhhHHO...",
  "...OHHHHHHHSHHO...",
  "....OHHHHSSSSSO...",
  "....OHHHSSSESsO...",
  ".....OHHsSSSSO....",
  ".....OOOOsssO.....",
  "..OOOrCGTTTGO.....",
  ".OrrrCCTTTTTTO....",
  "OrrCCCcTtTTTSO....",
  ".OCCCccTtGGTSO....",
  "..OCcccTtTTTO.....",
  "...OOcOTTtTTO.....",
  "....OOOPPPPPO.....",
]

/* Cape tip: two flutter frames that hang off the shoulders. */
const CAPE_A = [
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "OCO...............",
  "OccO..............",
  ".OccO.............",
  "..OOO.............",
]
const CAPE_B = [
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  "..................",
  ".O................",
  "OrO...............",
  "..................",
  "OO................",
  "OcO...............",
  ".OO...............",
]

const LEGS_STAND = [
  "......OPPOPPO.....",
  "......OPPOPPO.....",
  "......OGGOGGO.....",
  "......OBbOBbO.....",
  "......OBBOBBBO....",
  "......OOOOOOOO....",
]
const LEGS_STRIDE = [
  ".....OPPOOPPO.....",
  "....OPPO..OPPO....",
  "....OGGO...OGGO...",
  "...OBbO.....OBbO..",
  "...OBBBO....OBBBO.",
  "...OOOOO....OOOOO.",
]
const LEGS_PASS = [
  "......OPPPPO......",
  ".......OPPPO......",
  ".......OGGGO......",
  ".......OBbBO......",
  ".......OBBBBO.....",
  ".......OOOOOO.....",
]

const W = 18
const H = BODY.length + LEGS_STAND.length

type Run = { x: number; y: number; w: number; fill: string }

/* Merge horizontal runs of one colour into single rects. */
function runs(rows: string[], top = 0): Run[] {
  const out: Run[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const fill = PALETTE[ch]
      if (!fill) {
        x++
        continue
      }
      let w = 1
      while (row[x + w] === ch) w++
      out.push({ x, y: y + top, w, fill })
      x += w
    }
  })
  return out
}

const LAYERS = {
  body: runs(BODY),
  capeA: runs(CAPE_A),
  capeB: runs(CAPE_B),
  stand: runs(LEGS_STAND, BODY.length),
  stride: runs(LEGS_STRIDE, BODY.length),
  pass: runs(LEGS_PASS, BODY.length),
}

function Layer({ runs: list, className }: { runs: Run[]; className?: string }) {
  return (
    <g className={className}>
      {list.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </g>
  )
}

const path = [
  [27, 72], [34, 67], [42, 63], [42, 58],
  [40, 49], [38, 43], [30, 39], [32, 34],
  [42, 31], [51, 27], [58, 24], [65, 26],
  [76, 30], [79, 39], [87, 48], [91, 56], [85, 63], [85, 69],
]
const stops = [0, 3, 7, 11, 17]

export function Traveler({ stop }: { stop: number }) {
  const sprite = useRef<HTMLDivElement>(null)
  const previous = useRef(stops[stop])
  const destination = stops[stop]
  const [left, top] = path[destination]

  useLayoutEffect(() => {
    const node = sprite.current
    const start = previous.current
    previous.current = destination
    if (!node || start === destination || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const route = path.slice(Math.min(start, destination), Math.max(start, destination) + 1)
    if (start > destination) route.reverse()
    const duration = Math.min(1200, 120 * (route.length - 1))
    node.style.setProperty("--walk", `${duration}ms`)
    node.dataset.facing = path[start][0] > path[destination][0] ? "left" : "right"
    const animation = node.animate(route.map(([horizontal, vertical]) => ({
      left: `${horizontal}%`, top: `${vertical}%`,
    })), { duration, easing: "ease-in-out" })
    return () => {
      const progress = animation.effect?.getComputedTiming().progress ?? 1
      previous.current = Math.round(start + (destination - start) * progress)
      animation.cancel()
    }
  }, [destination])

  return (
    <div
      className={styles.traveler}
      ref={sprite}
      style={{ left: `${left}%`, top: `${top}%` }}
      aria-hidden="true"
    >
      <span className={styles.shadow} />
      <div className={styles.facing}>
        <svg
          key={stop}
          className={`${styles.sprite} ${styles.walking}`}
          viewBox={`0 0 ${W} ${H}`}
          shapeRendering="crispEdges"
          focusable="false"
        >
          <Layer runs={LAYERS.capeA} className={styles.capeA} />
          <Layer runs={LAYERS.capeB} className={styles.capeB} />
          <Layer runs={LAYERS.stand} className={styles.stand} />
          <Layer runs={LAYERS.stride} className={styles.stride} />
          <Layer runs={LAYERS.pass} className={styles.pass} />
          <Layer runs={LAYERS.body} />
        </svg>
      </div>
    </div>
  )
}
