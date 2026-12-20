import styles from "./weather.module.css"

export function Weather({ mode, still }: { mode: "clear" | "sunset" | "rain"; still: boolean }) {
  if (mode === "clear") return null

  return (
    <div aria-hidden="true" className={`${styles.weather} ${styles[mode]}`} data-still={still}>
      {mode === "sunset" && (
        <svg className={styles.light} viewBox="0 0 320 180" preserveAspectRatio="xMinYMin slice" shapeRendering="crispEdges">
          <g fill="#ffe18b" opacity=".14">
            <path d="M0 12h6v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8v5h8L0 45Z" />
            <path d="M5 0h12l181 118zM29 0h49l164 126zM86 0h6l103 81z" />
          </g>
          <g className={styles.motes} fill="#fff2ac">
            <path d="M18 59h2v1h-2zM44 35h1v1h-1zM57 80h1v1h-1zM23 122h1v1h-1zM96 48h2v1h-2zM129 84h1v1h-1zM78 132h2v1h-2zM158 26h1v1h-1zM212 64h1v1h-1z" />
            <path d="M35 88h1v1h1v1h-1v1h-1v-1h-1v-1h1zM73 51h1v1h1v1h-1v1h-1v-1h-1v-1h1z" />
          </g>
        </svg>
      )}
    </div>
  )
}
