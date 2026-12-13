import { useId } from "react"
import styles from "./living-bay.module.css"

const fireflies = [
  [321, 297], [380, 272], [403, 315], [579, 226], [624, 243],
  [418, 602], [464, 639], [905, 616], [878, 667], [848, 707],
]

function Cutter() {
  return (
    <g transform="translate(168 120) scale(2.25)">
      <g className={styles.crossing}>
        <path className={styles.wake} fill="#adfafa" d="M-11 0h5v1h-5zM-16 2h5v1h-5zM-21 4h3v1h-3zM5-1h6v1H5z" />
        <path fill="#061e34" opacity=".55" d="M-9 0h16v1H3v1h-9V1h-3z" />
        <path fill="#ffdb88" opacity=".45" d="M-4 2h6v1h-6zM-2 4h5v1h-5zM-3 6h2v1h-2z" />
        <g className={styles.bob}>
          <path fill="#241920" d="M0-21h1v18H0zM-10-4H4v-1h6v2H9v1H8v1H6v1H4v1H-6V0h-2v-1h-1v-2h-1z" />
          <path fill="#a2532f" d="M-8-3H5v-1h4v1H7v1H5v1H3v1h-9v-1h-2z" />
          <path fill="#f9bd66" d="M-8-3H5v1H-8zM5-4h4v1H5z" />
          <path fill="#39232a" d="M-1-19v3h-1v2h-1v2h-2v2h-2v2h-2v3h9v-14zM1-18h1v2h1v2h1v2h1v2h2v2h1v2H1z" />
          <path fill="var(--canvas)" d="M-1-16v10h-7v-2h2v-2h2v-2h1v-2h1v-2zM1-16v9h6v-1H6v-2H4v-2H3v-2H2v-2z" />
          <path fill="var(--fold)" d="M-8-7h4v-1h2v-4h1v6h-7zM1-14h1v4h1v2h2v1H1z" />
          <path fill="#d43935" d="M-5-20h5v2h-3v-1h-2z" />
          <path fill="#fff1a8" d="M-1-21h2v1h-2zM-6-5h2v2h-2z" />
        </g>
      </g>
    </g>
  )
}

function Gulls() {
  return (
    <g transform="translate(122 548)">
      <g className={styles.glide}>
        {["translate(0 0)", "translate(-33 18) scale(.76)", "translate(18 30) scale(.6)"].map((position, index) => (
          <g key={position} transform={position}>
            <path className={styles.wings} style={{ animationDelay: `${-index * .73}s` }}
              fill="#fff9e6" d="M-15-6h8v2h5v2h4v-3h4v-2h8v2H8v2H5v3H2v3h-5V0h-3v-2h-5v-2h-4z" />
            <path fill="#b1dae0" d="M-3 1h6v2h-6z" />
          </g>
        ))}
      </g>
    </g>
  )
}

export function LivingBay({ night, paused }: { night: boolean; paused: boolean }) {
  const glow = useId()
  return (
    <svg aria-hidden="true" className={styles.bay} data-night={night} data-paused={paused}
      viewBox="0 0 1024 1024" shapeRendering="crispEdges">
      <defs>
        <radialGradient id={glow}>
          <stop stopColor="#fffbc6" />
          <stop offset=".28" stopColor="#ffdc66" stopOpacity=".65" />
          <stop offset="1" stopColor="#ffac39" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill={night ? "#d5eefb" : "#fff0c3"}>
        <path className={styles.glint} d="M415 54h17v3h-17zM491 42h24v3h-24zM557 73h9v3h-9zM463 93h13v2h-13zM504 119h9v2h-9z" />
        <path className={styles.glint} d="M443 724h14v2h-14zM486 745h8v3h-8zM517 738h20v3h-20zM545 757h8v2h-8zM510 783h13v3h-13z" />
        <path className={styles.glint} d="M754 916h24v3h-24zM771 929h12v3h-12zM760 942h10v2h-10zM773 960h7v2h-7z" />
      </g>
      <g fill="#a1ecf1">
        <path className={styles.glint} d="M65 506h23v3H65zM90 504h8v2h-8zM392 921h17v3h-17zM412 918h8v2h-8zM934 449h24v3h-24z" />
        <path className={styles.glint} d="M124 180h13v2h-13zM139 177h16v2h-16zM542 865h24v3h-24zM569 862h11v2h-11zM848 96h20v2h-20z" />
      </g>
      <Cutter />
      {["translate(306 708)", "translate(369 735) scale(.76)"].map((position, index) => (
        <g key={position} transform={position} fill="#f8e8cf">
          {[0, 1, 2].map(puff => (
            <path key={puff} className={styles.smoke} style={{ animationDelay: `${-puff * 2 - index}s` }}
              d="M-4 0v-3h-3v-6h4v-3h7v3h3v6H3v3z" />
          ))}
        </g>
      ))}
      {night ? (
        <g fill={`url(#${glow})`}>
          <g className={styles.beacon}>
            <ellipse cx="782" cy="624" rx="70" ry="46" />
            <ellipse cx="677" cy="704" rx="160" ry="27" transform="rotate(-37 677 704)" opacity=".48" />
          </g>
          {fireflies.map(([left, top], index) => (
            <g key={left} transform={`translate(${left} ${top})`}>
              <g className={styles.firefly} style={{ animationDelay: `${-index * 2.31}s` }}>
                <circle r="10" />
                <rect x="-2" y="-2" width="4" height="4" fill="#fffaa6" />
              </g>
            </g>
          ))}
        </g>
      ) : <Gulls />}
    </svg>
  )
}
