"use client"

import { useState } from "react"
import { CHAPTERS, chapterDistrict } from "@/lib/harbor/chapters"
import type { District } from "@/lib/harbor/plaza"
import { useLanguage } from "@/lib/language-context"
import styles from "./atlas.module.css"

type Text = { es: string; en: string }

interface Spot {
  id: District
  step: number
  name: Text
  x: number
  y: number
  /** Anchor for the in-map name plaque. */
  tag: { x: number; y: number; anchor: "start" | "middle" | "end" }
}

// Order follows the walking route: pier → barrio → castle → archive under the castle.
const spots: Spot[] = [
  {
    id: "pegasos", step: 1, x: 128, y: 134,
    name: { es: "Los Pegasos", en: "Los Pegasos" },
    tag: { x: 112, y: 160, anchor: "middle" },
  },
  {
    id: "getsemani", step: 2, x: 192, y: 122,
    name: { es: "Getsemaní", en: "Getsemaní" },
    tag: { x: 192, y: 90, anchor: "middle" },
  },
  {
    id: "sanfelipe", step: 3, x: 276, y: 66,
    name: { es: "San Felipe", en: "San Felipe" },
    tag: { x: 276, y: 32, anchor: "middle" },
  },
  {
    id: "vault", step: 4, x: 276, y: 148,
    name: { es: "Archivo", en: "Archive" },
    tag: { x: 276, y: 184, anchor: "middle" },
  },
]

const legs: { d: string; under?: boolean }[] = [
  { d: "M128 134V146H160V122H192" },
  { d: "M192 122H246V66H276" },
  { d: "M276 66V148", under: true },
]

const centroRoofs: [number, number][] = [
  [54, 40], [70, 34], [88, 38], [106, 32], [124, 38], [62, 54], [80, 50], [98, 58],
  [118, 52], [136, 50], [52, 72], [72, 70], [90, 76], [110, 70], [130, 66], [60, 90],
  [78, 88], [96, 94], [116, 86], [134, 84], [70, 104], [88, 108], [124, 100],
]

const barrioRoofs: [number, number][] = [
  [166, 102], [180, 100], [200, 102], [214, 108], [168, 116], [206, 120], [214, 130],
  [168, 132], [182, 138], [198, 138],
]

const towers: [number, number, number][] = [[8, 186, 12], [18, 180, 18], [28, 188, 10], [40, 184, 14]]

const waves: [number, number][] = [
  [10, 40], [16, 80], [6, 120], [24, 146], [70, 140], [96, 176], [150, 166], [190, 180],
  [176, 20], [206, 50], [214, 160], [160, 6], [100, 8],
]

const stars: [number, number][] = [[14, 8], [52, 14], [94, 4], [150, 22], [196, 8], [228, 30], [302, 10], [180, 60]]

function Houses({ roofs }: { roofs: [number, number][] }) {
  return roofs.map(([x, y], i) => (
    <g key={x + "-" + y} transform={`translate(${x - 2} ${y - 2})`}>
      <path d="M1 4h11v7H1z" fill="var(--stone)" opacity=".6" />
      <path d="M0 4h11v6H0z" fill={i % 2 ? "var(--fort)" : "var(--barrio)"} />
      <path d="M-1 5V3h2V1h2V0h5v1h2v2h2v2z" className={styles.roof} />
      <path d="M1 3h9M2 6v2m6-2v2m-3-2v4" stroke="var(--stone)" strokeWidth="1.4" />
    </g>
  ))
}

function Chart({
  district, active, night, es, onPick, label,
}: {
  district: District
  active: District | null
  night: boolean
  es: boolean
  onPick: (id: District) => void
  label: string
}) {
  const here = spots.find((spot) => spot.id === district)!

  return (
    <svg className={styles.map} viewBox="0 0 320 200" role="img" aria-label={label}>
      <defs>
        <pattern id="atlas-dither" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" className={styles.dither} />
          <rect x="2" y="2" width="1" height="1" className={styles.dither} />
        </pattern>
      </defs>

      <g shapeRendering="crispEdges">
        <rect width="320" height="200" className={styles.sea} />
        <path d="M0 124H236V200H0Z" className={styles.bay} />
        <rect width="320" height="200" fill="url(#atlas-dither)" opacity=".5" />
        {night
          ? <g className={styles.star}>{stars.map(([x, y]) => <rect key={x + "-" + y} x={x} y={y} width="2" height="2" />)}</g>
          : null}
        <g className={styles.wave} fill="none" strokeWidth="1.5">
          {waves.map(([x, y]) => <path key={x + "-" + y} d={`M${x} ${y}h4v-2h4v2h4`} />)}
        </g>
        {night ? <path d="M196 176h12v2h-12zM198 182h8v2h-8zM200 188h4v2h-4z" className={styles.moon} /> : null}

        {/* Bocagrande towers across the bay */}
        <path d="M0 178H50V200H0Z" className={styles.land} />
        <g className={styles.tower}>
          {towers.map(([x, y, h]) => <rect key={x} x={x} y={y - h + 8} width="7" height={h} />)}
        </g>
        {night ? <g className={styles.window}>{towers.map(([x, y, h]) => <rect key={x} x={x + 2} y={y - h + 11} width="2" height="2" />)}</g> : null}

        <g transform="translate(184 56)">
          <path d="M-16 0H16L10 6H-10Z" fill="#59311f" />
          <path d="M-2-24V0" stroke="#5c4124" strokeWidth="2" />
          <path d="M-4-20L-15-3H-4ZM0-21V-3H13Z" fill="#fff2c9" />
          <path d="M-2-24h10l-10 4z" fill="#e3553b" />
          <path d="M-13 8h24m-17 3H5" stroke="var(--wave)" />
        </g>

        {/* Mainland and the hill of San Lázaro */}
        <path d="M238 0H320V200H262V168H244V112H238Z" className={styles.land} />
        <path d="M250 100H302V88H296V76H290V60H262V76H256V88H250Z" className={styles.hill} />
        <path d="M264 46H288V62H264Z" className={styles.fort} />
        <path d="M260 42H268V48H260ZM284 42H292V48H284ZM272 38H280V46H272Z" className={styles.fort} />
        <path d="M262 60H290V64H262Z" className={styles.wall} />

        <path d="M275 38V7" stroke="var(--stone)" strokeWidth="2" />
        <path d="M276 7h16v6h-16z" fill="#f8cc41" />
        <path d="M276 13h16v3h-16z" fill="#195487" />
        <path d="M276 16h16v3h-16z" fill="#c73b35" />
        <path d="M258 57h36v4h-36zm5-7h4v4h-4zm10 0h4v4h-4zm10 0h4v4h-4z" className={styles.wall} />
        {[[251, 24], [306, 40], [307, 90], [258, 107], [301, 114], [311, 177], [47, 60], [87, 62]].map(([x, y]) =>
          <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M0 0v10" stroke="var(--stone)" strokeWidth="2" />
            <path d="M0 1Q-9-8-9 3L-2 1Q-8 3-5 8L0 2L6 7Q7 2 3 1L9 2Q7-6 1-2L-2-7Z" fill={night ? "#37614c" : "#306b43"} />
          </g>
        )}

        {/* Underground archive cut-away */}
        <path d="M252 124H300V170H252Z" className={styles.earth} />
        <path d="M252 124H300V170H252Z" fill="none" className={styles.cut} strokeWidth="2" strokeDasharray="4 2" />
        <path d="M264 158V144H268V140H284V144H288V158Z" className={styles.vault} />
        <path d="M274 158V150H278V158Z" className={styles.door} />

        {/* Walled city */}
        <path
          d="M40 34H56V26H140V34H150V98H144V112H112V120H60V112H48V100H36V40H40Z"
          className={styles.city} strokeWidth="4"
        />
        <g className={styles.wall}>
          {[[32, 36], [52, 22], [136, 22], [146, 30], [146, 94], [140, 108], [56, 116], [44, 108], [32, 96]].map(([x, y]) => (
            <rect key={x + "-" + y} x={x} y={y} width="8" height="8" />
          ))}
        </g>
        <Houses roofs={centroRoofs} />
        <g transform="translate(111 105)">
          <path d="M-14 9V0h8v-17h2v-6h8v6h2V0h8v9z" fill="var(--stone)" />
          <path d="M-13 8V1h8v-17H5V1h8v7zM-5-18l5-10 5 10z" className={styles.clock} />
          <path d="M-7-17H7M-7-6H7M-14 0H14" stroke="var(--stone)" strokeWidth="2" />
          <circle cy="-11" r="4" fill="#fff4d9" stroke="#583419" />
          <path d="M0-14v3h2" stroke="#583419" fill="none" />
          {[-9, 0, 9].map(x => <path key={x} transform={`translate(${x} 0)`} d="M-2 9V5a2 2 0 0 1 4 0v4z" fill="#432f25" />)}
        </g>

        {/* Camellón bridge and Getsemaní */}
        <path d="M150 100H162V106H150Z" className={styles.bridge} />
        <path d="M162 96H214V104H226V140H208V150H168V142H158V104H162Z" className={styles.barrio} />
        <Houses roofs={barrioRoofs} />
        <path d="M226 118H238V126H226Z" className={styles.bridge} />

        {night
          ? <g className={styles.window}>
              {[...centroRoofs, ...barrioRoofs].filter((_, i) => i % 3 === 0).map(([x, y]) => (
                <rect key={x + "-" + y} x={x + 2} y={y + 1} width="2" height="2" />
              ))}
            </g>
          : null}

        {/* Pegasos pier with its two winged horses */}
        <path d="M118 120H138V126H132V142H124V126H118Z" className={styles.pier} />
        <path d="M114 118h4v-4h2v-2h2v6zM142 118h-4v-4h-2v-2h-2v6z" className={styles.pegasus} />
      </g>

      <g className={styles.ink} fontFamily="Georgia, serif" fontStyle="italic">
        <text x="6" y="16" fontSize="10">{es ? "Mar Caribe" : "Caribbean Sea"}</text>
        <text x="58" y="138" fontSize="9">{es ? "Bahía" : "Bay"}</text>
      </g>

      <g fill="none" strokeLinecap="square">
        {legs.map((leg) => (
          <path key={leg.d} d={leg.d} className={leg.under ? styles.tunnel : styles.route} strokeWidth="3" />
        ))}
      </g>

      <g shapeRendering="crispEdges">
        {spots.map((spot) => {
          const current = spot.id === district
          const classes = [styles.marker, current ? styles.here : "", active === spot.id ? styles.active : ""].join(" ")
          return (
            <g
              key={spot.id}
              className={classes}
              transform={`translate(${spot.x} ${spot.y})`}
              onClick={() => onPick(spot.id)}
              data-testid={`atlas-marker-${spot.id}`}
            >
              <rect x="-16" y="-16" width="32" height="32" fill="transparent" />
              <rect className={styles.ring} x="-12" y="-12" width="24" height="24" fill="none" strokeWidth="2" />
              <rect className={styles.pin} x="-8" y="-8" width="16" height="16" strokeWidth="2" />
              <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="ui-monospace, monospace" shapeRendering="auto">
                {spot.step}
              </text>
            </g>
          )
        })}

        {/* You-are-here arrow */}
        <g transform={`translate(${here.x} ${here.y - 14})`} className={styles.arrow} key={district}>
          <path d="M-6 -12H6V-6H3V-3H1V0H-1V-3H-3V-6H-6Z" />
        </g>
      </g>

      <g className={styles.tags}>
        {spots.map((spot) => {
          const width = spot.name[es ? "es" : "en"].length * 5.6 + 10
          const x = spot.tag.anchor === "middle" ? spot.tag.x - width / 2 : spot.tag.anchor === "end" ? spot.tag.x - width : spot.tag.x
          return (
            <g key={spot.id} className={spot.id === district ? styles.tagHere : undefined}>
              <rect x={x} y={spot.tag.y - 9} width={width} height="13" rx="1" shapeRendering="crispEdges" />
              <text x={x + width / 2} y={spot.tag.y + 1} textAnchor="middle" fontSize="9" fontWeight="700">
                {spot.name[es ? "es" : "en"]}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export function Atlas({ district, night, onVisit }: { district: District; night: boolean; onVisit: (next: District) => void }) {
  const { language, t } = useLanguage()
  const es = language === "es"
  const [active, setActive] = useState<District | null>(null)
  const here = spots.find((spot) => spot.id === district)!

  function visit(id: District) {
    if (id !== district) onVisit(id)
  }

  const route = spots.map((spot) => spot.name[language]).join(" → ")
  const label = es
    ? `Mapa ilustrado de Cartagena${night ? " de noche" : ""}. Ruta: ${route}. Estás en ${here.name.es}.`
    : `Illustrated map of Cartagena${night ? " at night" : ""}. Route: ${route}. You are in ${here.name.en}.`

  return (
    <div className={styles.atlas} data-night={night || undefined} lang={language} data-testid="atlas">
      <p className={styles.lede}>
        {es ? <>Estás en <strong>{here.name.es}</strong>. Elige otro punto de la ruta para ir directo.</>
          : <>You are in <strong>{here.name.en}</strong>. Pick another stop on the route to go straight there.</>}
      </p>

      <div className={styles.layout}>
        <div className={styles.frame}>
          <Chart district={district} active={active} night={night} es={es} onPick={visit} label={label} />
        </div>

        <ul className={styles.stops} aria-label={es ? "Destinos" : "Destinations"}>
          {spots.map((spot) => {
            const current = spot.id === district
            return (
              <li key={spot.id}>
                <button
                  type="button"
                  className={styles.stop}
                  aria-current={current ? "location" : undefined}
                  aria-disabled={current || undefined}
                  onClick={() => visit(spot.id)}
                  onFocus={() => setActive(spot.id)}
                  onBlur={() => setActive(null)}
                  onMouseEnter={() => setActive(spot.id)}
                  onMouseLeave={() => setActive(null)}
                  data-testid={`atlas-visit-${spot.id}`}
                >
                  <b aria-hidden="true">{spot.step}</b>
                  <span>
                    <strong>{spot.name[language]}</strong>
                    <small>{CHAPTERS.filter(id => chapterDistrict[id] === spot.id).map(id => t.nav[id]).join(" · ")}</small>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
