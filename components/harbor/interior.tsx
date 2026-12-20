"use client"

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { useLanguage } from "@/lib/language-context"
import styles from "./interior.module.css"

type Place = "agency" | "residence" | "projection"
type Text = { es: string; en: string }

interface Spot {
  id: string
  x: number
  y: number
  secret?: boolean
  short: Text
  label: Text
  description: Text
  clue: Text
}

interface SecretItem {
  name: Text
  subtitle: Text
  story: Text
  foundPrompt: Text
}

interface Room {
  eyebrow: Text
  sceneLabel: Text
  spots: [Spot, Spot, Spot, Spot]
  secret: SecretItem
}

const ROOMS: Record<Place, Room> = {
  agency: {
    eyebrow: {
      es: "Interior · Agencia de pasadías · La Bodeguita",
      en: "Interior · Day-trip agency · La Bodeguita",
    },
    sceneLabel: {
      es: "Interior pixel art de la agencia de pasadías junto al muelle, con ventana a la bahía, carta náutica, mostrador turquesa y baúl de mimbre.",
      en: "Pixel-art interior of the day-trip agency by the pier, with a bay window, nautical chart, turquoise counter, and woven chest.",
    },
    spots: [
      {
        id: "window",
        x: 17,
        y: 35,
        short: { es: "Ventana", en: "Window" },
        label: { es: "Ventana al muelle", en: "Pier window" },
        description: {
          es: "La brisa salada entra desde La Bodeguita. Afuera esperan las lanchas rumbo a Isla Grande.",
          en: "Salt breeze drifts in from La Bodeguita. Outside, launches wait for the run to Isla Grande.",
        },
        clue: {
          es: "El capitán Tomás dejó dicho que nunca guarda su instrumento de rumbo cerca del agua salada.",
          en: "Captain Tomás always says he never leaves his navigation gear right by the sea spray.",
        },
      },
      {
        id: "chart",
        x: 47,
        y: 33,
        short: { es: "Carta", en: "Chart" },
        label: { es: "Carta de las islas", en: "Islands chart" },
        description: {
          es: "Un mapa pintado a mano marca los bajos de coral entre Bocachica y las Islas del Rosario.",
          en: "A hand-painted chart traces the coral shoals between Bocachica and the Rosario Islands.",
        },
        clue: {
          es: "Una nota en lápiz al margen señala hacia los estantes del fondo, junto a las cartas enrolladas.",
          en: "A pencil note in the margin points toward the back shelves, beside the rolled-up charts.",
        },
      },
      {
        id: "counter",
        x: 50,
        y: 69,
        short: { es: "Mostrador", en: "Counter" },
        label: { es: "Mostrador turquesa", en: "Turquoise counter" },
        description: {
          es: "Sobre la madera de cedro descansan el libro de embarque, los tiquetes y una campanilla de recepción.",
          en: "On the cedar countertop sit the boarding ledger, paper tickets, and a small reception bell.",
        },
        clue: {
          es: "Quien abrió temprano dejó entreabierto el baúl de mimbre a la derecha; algo dorado brilla dentro.",
          en: "Whoever opened early left the woven chest on the right cracked open; something golden glints inside.",
        },
      },
      {
        id: "chest",
        x: 85,
        y: 60,
        secret: true,
        short: { es: "Baúl", en: "Chest" },
        label: { es: "Baúl del capitán", en: "Captain’s chest" },
        description: {
          es: "Entre cartas náuticas enrolladas y un cabo de cáñamo asoma una caja octogonal de latón pulido.",
          en: "Tucked between rolled nautical charts and hemp rope sits a polished brass octagonal case.",
        },
        clue: {
          es: "Su aguja todavía apunta al norte, incluso cuando cambia la marea de la bahía.",
          en: "Its needle still holds true north even when the bay tide turns.",
        },
      },
    ],
    secret: {
      name: { es: "Brújula de latón", en: "Brass compass" },
      subtitle: { es: "Objeto secreto · Los Pegasos", en: "Secret object · Los Pegasos" },
      foundPrompt: {
        es: "Has encontrado la brújula de latón escondida en el baúl del capitán.",
        en: "You found the brass compass hidden inside the captain’s chest.",
      },
      story: {
        es: "Perteneció a los viejos lancheros del muelle de La Bodeguita. En su tapa grabaron las coordenadas de Isla Grande para volver siempre antes del atardecer.",
        en: "It belonged to the veteran boatmen of La Bodeguita pier. Inside its lid they engraved the coordinates to Isla Grande so every crew makes it back before dusk.",
      },
    },
  },
  residence: {
    eyebrow: {
      es: "Interior · Casa colonial · Getsemaní",
      en: "Interior · Colonial house · Getsemaní",
    },
    sceneLabel: {
      es: "Interior pixel art de una casa colonial cartagenera con balcón de madera y buganvillas, mecedora, arco al patio interior, baldosas hidráulicas y hornacina con tinaja.",
      en: "Pixel-art interior of a Cartagena colonial house with a wooden balcony and bougainvillea, rocking chair, courtyard arch, mosaic tiles, and a wall niche with a clay jug.",
    },
    spots: [
      {
        id: "balcony",
        x: 17,
        y: 31,
        short: { es: "Balcón", en: "Balcony" },
        label: { es: "Balcón de buganvillas", en: "Bougainvillea balcony" },
        description: {
          es: "Los balaustres de madera dejan pasar la tarde de Getsemaní mientras caen pétalos fucsia al pasillo.",
          en: "Turned wooden balusters let the Getsemaní afternoon in while fuchsia petals drift down the gallery.",
        },
        clue: {
          es: "Desde aquí se ve el muro opuesto del salón: la luz del patio cae directo sobre la hornacina pintada.",
          en: "From here you can see the far wall: courtyard sunlight falls straight onto the painted niche.",
        },
      },
      {
        id: "rocker",
        x: 20,
        y: 73,
        short: { es: "Mecedora", en: "Rocker" },
        label: { es: "Mecedora momposina", en: "Wicker rocking chair" },
        description: {
          es: "Una mecedora de mimbre y una taza de tinto esperan junto al suelo de baldosas hidráulicas.",
          en: "A cane rocking chair and a cup of black coffee rest on the geometric hydraulic mosaic floor.",
        },
        clue: {
          es: "Los vecinos cuentan que la casa conserva su aldaba original de bronce, guardada lejos de la humedad del patio.",
          en: "Neighbors say the house keeps its original bronze door-knocker tucked away from the damp courtyard.",
        },
      },
      {
        id: "patio",
        x: 50,
        y: 46,
        short: { es: "Patio", en: "Courtyard" },
        label: { es: "Arco del patio interior", en: "Courtyard archway" },
        description: {
          es: "Bajo el arco encalado crecen helechos en macetas de barro y cuelga un farol de hierro forjado.",
          en: "Beneath the lime-washed arch, ferns thrive in clay pots under a wrought-iron lantern.",
        },
        clue: {
          es: "Junto a la tinaja de barro, a la derecha, una repisa azul guarda una pieza que destella con el sol.",
          en: "Beside the clay water jug on the right, a blue-tiled ledge holds a piece glinting in the sun.",
        },
      },
      {
        id: "niche",
        x: 84,
        y: 48,
        secret: true,
        short: { es: "Hornacina", en: "Wall niche" },
        label: { es: "Hornacina de la tinaja", en: "Niche by the clay jug" },
        description: {
          es: "Sobre los azulejos pintados, detrás de la tinaja de barro fresco, reposa una figura de bronce labrado.",
          en: "On the painted tiles behind the cool terracotta jug rests a finely cast bronze figure.",
        },
        clue: {
          es: "Tiene cola curva y argolla pesada: es un clásico símbolo de las puertas cartageneras.",
          en: "It has a curled tail and heavy strike ring—a classic emblem of Cartagena doorways.",
        },
      },
    ],
    secret: {
      name: { es: "Aldaba de iguana", en: "Iguana door-knocker" },
      subtitle: { es: "Objeto secreto · Casa Añil", en: "Secret object · Casa Añil" },
      foundPrompt: {
        es: "Has descubierto la aldaba de iguana en la hornacina de la casa colonial.",
        en: "You discovered the iguana door-knocker in the colonial house niche.",
      },
      story: {
        es: "En Cartagena, las aldabas de bronce contaban quién habitaba cada casa. Esta iguana vigiló el portón de Casa Añil durante generaciones antes de quedar resguardada en el salón.",
        en: "In Cartagena, bronze knockers told passersby who lived behind each door. This iguana guarded Casa Añil’s gate for generations before being kept safe inside the parlor.",
      },
    },
  },
  projection: {
    eyebrow: {
      es: "Interior · Iglesia de la Trinidad · Getsemaní",
      en: "Interior · Trinidad Church · Getsemaní",
    },
    sceneLabel: {
      es: "Interior pixel art de la Iglesia de la Trinidad con vigas de cedro, vitrales de colores, altar con atril, bancas de madera y galería del coro.",
      en: "Pixel-art interior of Trinidad Church with cedar roof beams, stained-glass windows, altar lectern, wooden pews, and the choir alcove.",
    },
    spots: [
      {
        id: "stained",
        x: 16,
        y: 38,
        short: { es: "Vitrales", en: "Stained glass" },
        label: { es: "Vitrales del Caribe", en: "Caribbean stained glass" },
        description: {
          es: "Vidrios azul mar, ámbar y buganvilla tiñen las paredes de cal y dibujan cuadros de luz en el piso.",
          en: "Sea-blue, amber, and magenta glass panes tint the lime walls and paint squares of light on the stone floor.",
        },
        clue: {
          es: "Al caer la tarde, el último rayo dorado cruza la nave y apunta directo al rincón elevado del coro.",
          en: "At dusk, the last golden beam crosses the nave and points straight to the raised choir corner.",
        },
      },
      {
        id: "altar",
        x: 49,
        y: 42,
        short: { es: "Altar", en: "Altar" },
        label: { es: "Arco mayor y atril", en: "Main arch & lectern" },
        description: {
          es: "El atril de madera sostiene las hojas del culto bajo el arco encalado y la pantalla lista para proyectar.",
          en: "The wooden lectern holds the evening service notes beneath the lime arch and projection backdrop.",
        },
        clue: {
          es: "En el margen del himnario dice que el ensayo siempre arranca con un toque de bronce desde la galería derecha.",
          en: "A note in the hymnal margin says rehearsal always begins with a ring of bronze from the right gallery.",
        },
      },
      {
        id: "pews",
        x: 39,
        y: 81,
        short: { es: "Bancas", en: "Pews" },
        label: { es: "Bancas de cedro", en: "Cedar pews" },
        description: {
          es: "Hileras de cedro pulido por décadas de cantos y brisa que entra desde la Plaza de la Trinidad.",
          en: "Rows of cedar polished by decades of singing and warm breeze drifting in from Plaza de la Trinidad.",
        },
        clue: {
          es: "Si miras hacia la derecha, bajo el farol de la galería del coro, verás un destello metálico en la repisa.",
          en: "Look to the right beneath the choir gallery sconce—a metallic glint catches the candlelight on the ledge.",
        },
      },
      {
        id: "choir",
        x: 84,
        y: 46,
        secret: true,
        short: { es: "Coro", en: "Choir loft" },
        label: { es: "Repisa del coro", en: "Choir loft ledge" },
        description: {
          es: "Bajo el farol de cera del costado derecho descansa una pequeña campana de mano con mango de cedro.",
          en: "Beneath the right-hand candle sconce rests a small handbell with a turned cedar handle.",
        },
        clue: {
          es: "Al rozarla, su sonido claro resuena hasta las vigas altas del artesonado.",
          en: "At the slightest touch, its clear tone carries all the way up to the cedar rafters.",
        },
      },
    ],
    secret: {
      name: { es: "Campanilla de bronce", en: "Bronze choir bell" },
      subtitle: { es: "Objeto secreto · La Trinidad", en: "Secret object · La Trinidad" },
      foundPrompt: {
        es: "Has hallado la campanilla de bronce en la repisa del coro.",
        en: "You found the bronze choir bell on the choir loft ledge.",
      },
      story: {
        es: "Antes de que existieran proyectores ni consolas, un solo toque de esta campanilla avisaba al coro y a la plaza entera que el encuentro en La Trinidad estaba por comenzar.",
        en: "Long before projectors or sound boards, a single chime of this bell signaled the choir and the whole square outside that evening gathering at La Trinidad was about to begin.",
      },
    },
  },
}

function SecretArt({ place }: { place: Place }) {
  if (place === "agency") {
    return (
      <svg className={styles.relicIcon} viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
        <path fill="#e9a94e" d="M9 2h6v2H9zM8 4h8v1H8zM6 5h12v2H6zM4 7h16v10H4zM6 17h12v2H6zM8 19h8v2H8z" />
        <path fill="#ffda90" d="M10 2h4v1h-4zM6 5h12v1H6zM5 7h2v10H5zM17 7h2v10h-2zM7 18h10v1H7z" />
        <path fill="#0b2231" d="M7 7h10v10H7z" />
        <path fill="#143a4f" d="M8 8h8v8H8z" />
        <path fill="#fff4d9" d="M11 8h2v1h-2zM11 15h2v1h-2zM8 11h1v2H8zM15 11h1v2h-1z" />
        <path fill="#ce6338" d="M11 9h2v3h-2zM12 8h1v2h-1z" />
        <path fill="#62e4d6" d="M11 12h2v3h-2z" />
        <path fill="#ffda90" d="M11 11h2v2h-2z" />
        <path className={styles.glint} fill="#fffaf0" d="M3 3h1v3H3zM2 4h3v1H2zM19 18h1v3h-1zM18 19h3v1h-3z" />
      </svg>
    )
  }
  if (place === "residence") {
    return (
      <svg className={styles.relicIcon} viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
        <path fill="#8a5a33" d="M7 2h10v2H7zM6 4h12v15H6zM8 19h8v2H8z" />
        <path fill="#6b3f22" d="M7 4h10v15H7z" />
        <path fill="#e9a94e" d="M10 4h4v2h1v4h-1v3h-1v2h-2v-2h-1v-3H9V6h1z" />
        <path fill="#ffda90" d="M11 4h2v2h1v3h-1v4h-2V9h-1V6h1z" />
        <path fill="#e9a94e" d="M8 7h2v2H8zM14 7h2v2h-2zM8 11h2v2H8zM14 11h2v2h-2z" />
        <path fill="#d28f3d" d="M8 15h8v2H8zM7 17h2v4H7zM15 17h2v4h-2zM9 20h6v2H9z" />
        <path fill="#ffda90" d="M9 20h6v1H9z" />
        <path fill="#0b2231" d="M10 6h1v1h-1zM13 6h1v1h-1z" />
        <path className={styles.glint} fill="#62e4d6" d="M3 5h1v3H3zM2 6h3v1H2zM20 14h1v3h-1zM19 15h3v1h-3z" />
      </svg>
    )
  }
  return (
    <svg className={styles.relicIcon} viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#6b3f22" d="M11 2h2v5h-2zM10 3h4v1h-4z" />
      <path fill="#8a5a33" d="M11 2h1v4h-1z" />
      <path fill="#e9a94e" d="M9 7h6v2h1v3h1v4h2v2H5v-2h2v-4h1V9h1z" />
      <path fill="#ffda90" d="M10 7h3v2h1v7H8v-4h1V9h1zM6 16h12v1H6z" />
      <path fill="#b8762c" d="M5 17h14v1H5zM14 9h1v7h-1z" />
      <path fill="#ffda90" d="M11 18h2v3h-2z" />
      <path fill="#ce6338" d="M11 20h2v1h-2z" />
      <path className={styles.glint} fill="#62e4d6" d="M3 9h2v1H3zM4 8h1v3H4zM19 7h2v1h-2zM20 6h1v3h-1z" />
    </svg>
  )
}

function AgencyScene({ found }: { found: boolean }) {
  return (
    <svg className={styles.scene} viewBox="0 0 160 96" aria-hidden="true" shapeRendering="crispEdges">
      {/* Timber ceiling */}
      <path fill="#6b3f22" d="M0 0h160v14H0z" />
      <path fill="#4c2b16" d="M0 12h160v2H0zM16 0h4v14h-4zM52 0h4v14h-4zM104 0h4v14h-4zM140 0h4v14h-4z" />
      <path fill="#8a5a33" d="M2 3h12v2H2zM22 3h28v2H22zM58 3h44v2H58zM110 3h28v2h-28z" />
      {/* Cream plaster wall & turquoise wainscot */}
      <path fill="#f3dfb0" d="M0 14h160v34H0z" />
      <path fill="#ead09b" d="M0 14h160v2H0zM0 45h160v3H0z" />
      <path fill="#14968c" d="M0 48h160v16H0z" />
      <path fill="#00766c" d="M0 48h160v2H0zM0 62h160v2H0zM10 50h2v12h-2zM26 50h2v12h-2zM42 50h2v12h-2zM114 50h2v12h-2zM130 50h2v12h-2zM146 50h2v12h-2z" />
      {/* Hanging nautical lamp */}
      <path fill="#0b2231" d="M79 12h2v5h-2zM76 17h8v2h-8z" />
      <path className={styles.shimmer} fill="#ffda90" d="M77 19h6v3h-6z" />
      <path fill="#fffaf0" d="M79 20h2v1h-2z" />
      {/* Arched bay window (left) */}
      <path fill="#00766c" d="M8 18h6v30H8zM40 18h6v30h-6z" />
      <path fill="#0b2231" d="M14 18h26v30H14z" />
      <path fill="#4fb6e8" d="M16 20h22v14H16z" />
      <path fill="#62e4d6" d="M16 32h22v3H16z" />
      <path fill="#ffda90" d="M31 22h4v4h-4z" />
      <path fill="#14968c" d="M16 35h22v11H16z" />
      <path className={styles.shimmer} fill="#fffaf0" d="M18 39h4v1h-4zM29 42h5v1h-5z" />
      {/* Tiny sailboat in bay window */}
      <path fill="#fffaf0" d="M24 27h2v7h-2zM26 29h3v5h-3zM22 30h2v4h-2z" />
      <path fill="#ce6338" d="M21 34h9v2h-9zM22 36h7v1h-7z" />
      <path fill="#6b3f22" d="M16 42h6v4h-6zM17 40h2v2h-2zM20 40h2v2h-2z" />
      {/* Window mullions & sill */}
      <path fill="#0b2231" d="M26 20h2v26h-2zM16 33h22v1H16z" />
      <path fill="#6b3f22" d="M11 47h32v3H11z" />
      {/* Wall chart of Islas del Rosario */}
      <path fill="#6b3f22" d="M54 22h44v23H54z" />
      <path fill="#fff4d9" d="M56 24h40v19H56z" />
      <path fill="#67c8b8" d="M58 26h36v15H58z" />
      <path fill="#e9a94e" d="M60 28h8v5h-8zM73 33h10v5H73zM85 28h7v4h-7z" />
      <path fill="#ce6338" d="M66 31h2v1h-2zM70 33h2v1h-2zM75 35h2v1h-2zM81 33h2v1h-2zM86 30h2v1h-2z" />
      <path fill="#0b2231" d="M60 37h3v3h-3z" />
      {/* Life preserver & hanging rope */}
      <path fill="#fffaf0" d="M104 23h10v10h-10z" />
      <path fill="#ce6338" d="M107 23h4v2h-4zM107 31h4v2h-4zM104 26h2v4h-2zM112 26h2v4h-2z" />
      <path fill="#f3dfb0" d="M106 25h6v6h-6z" />
      <path fill="#d28f3d" d="M106 36h6v2h-6zM105 38h8v2h-8zM106 40h6v2h-6z" />
      {/* Checkered Cartagena floor */}
      <path fill="#ead09b" d="M0 64h160v32H0z" />
      <g fill="#ce6338">
        <path d="M0 64h16v8H0zM32 64h16v8H32zM64 64h16v8H64zM96 64h16v8H96zM128 64h16v8h-16z" />
        <path d="M16 72h16v8H16zM48 72h16v8H48zM80 72h16v8H80zM112 72h16v8h-16zM144 72h16v8h-16z" />
        <path d="M0 80h16v8H0zM32 80h16v8H32zM64 80h16v8H64zM96 80h16v8H96zM128 80h16v8h-16z" />
        <path d="M16 88h16v8H16zM48 88h16v8H48zM80 88h16v8H80zM112 88h16v8h-16zM144 88h16v8h-16z" />
      </g>
      <path fill="#b6522e" d="M0 64h160v2H0z" />
      {/* Wooden waiting bench on left */}
      <path fill="#6b3f22" d="M10 66h28v4H10zM12 70h3v10h-3zM33 70h3v10h-3z" />
      <path fill="#8a5a33" d="M10 66h28v2H10z" />
      {/* Turquoise reception counter */}
      <path fill="#4c2b16" d="M50 56h60v4H50z" />
      <path fill="#8a5a33" d="M51 56h58v2H51z" />
      <path fill="#00766c" d="M52 60h56v20H52z" />
      <path fill="#14968c" d="M56 63h14v13H56zM73 63h14v13H73zM90 63h14v13H90z" />
      <path fill="#ffda90" d="M52 78h56v2H52z" />
      {/* Ledger, tickets & bell on counter */}
      <path fill="#fff4d9" d="M60 51h14v5H60z" />
      <path fill="#0b2231" d="M66 51h2v5h-2zM62 53h3v1h-3zM69 53h3v1h-3z" />
      <path fill="#ffda90" d="M84 53h6v3h-6zM86 52h2v1h-2z" />
      <path fill="#ce6338" d="M95 52h7v4h-7z" />
      <path fill="#fffaf0" d="M96 53h5v1h-5z" />
      {/* Shelves & woven captain's chest on right */}
      <path fill="#6b3f22" d="M122 22h30v3h-30zM122 35h30v3h-30z" />
      <path fill="#fff4d9" d="M125 18h10v4h-10zM138 19h11v3h-11z" />
      <path fill="#62e4d6" d="M127 29h6v6h-6z" />
      <path fill="#ce6338" d="M138 30h10v5h-10z" />
      {/* Woven chest */}
      <path fill="#6b3f22" d="M122 54h30v24h-30z" />
      <path fill="#8a5a33" d="M124 58h26v18h-26z" />
      <path fill="#a57042" d="M126 60h6v3h-6zM135 60h6v3h-6zM144 60h4v3h-4zM129 66h6v3h-6zM138 66h6v3h-6zM126 72h6v3h-6zM135 72h6v3h-6z" />
      {/* Slightly open lid + brass compass secret */}
      <path fill="#4c2b16" d="M121 51h32v5h-32z" />
      <path fill="#0b2231" d="M124 54h26v4h-26z" />
      {!found ? (
        <>
          <path fill="#e9a94e" d="M133 54h7v5h-7z" />
          <path fill="#ffda90" d="M134 54h5v3h-5z" />
          <path fill="#ce6338" d="M136 55h2v1h-2z" />
          <path className={styles.glint} fill="#fffaf0" d="M136 47h1v5h-1zM134 49h5v1h-5z" />
        </>
      ) : (
        <path fill="#62e4d6" d="M135 55h3v2h-3z" />
      )}
    </svg>
  )
}

function ResidenceScene({ found }: { found: boolean }) {
  return (
    <svg className={styles.scene} viewBox="0 0 160 96" aria-hidden="true" shapeRendering="crispEdges">
      {/* Courtyard sky peek & terracotta eaves */}
      <path fill="#4fb6e8" d="M44 0h72v18H44z" />
      <path fill="#62e4d6" d="M44 12h72v6H44z" />
      <path fill="#ce6338" d="M0 0h48v10H0zM112 0h48v10h-48z" />
      <path fill="#9c4325" d="M0 8h48v3H0zM112 8h48v3h-48zM8 0h4v8H8zM20 0h4v8h-4zM32 0h4v8h-4zM124 0h4v8h-4zM136 0h4v8h-4zM148 0h4v8h-4z" />
      <path fill="#6b3f22" d="M0 11h160v4H0z" />
      {/* Warm ochre colonial walls */}
      <path fill="#ffce73" d="M0 15h160v49H0z" />
      <path fill="#e9a94e" d="M0 15h160v2H0zM0 61h160v3H0zM48 15h3v49h-3zM109 15h3v49h-3z" />
      {/* Center colonial archway to courtyard */}
      <path fill="#0b2231" d="M54 20h52v44H54z" />
      <path fill="#ffce73" d="M54 20h4v4h-4zM102 20h4v4h-4z" />
      <path fill="#fff4d9" d="M58 22h44v42H58z" />
      <path fill="#f3dfb0" d="M58 22h44v5H58zM58 46h44v18H58z" />
      {/* Hanging iron lantern in archway */}
      <path fill="#0b2231" d="M79 15h2v10h-2zM76 25h8v8h-8z" />
      <path className={styles.shimmer} fill="#ffda90" d="M78 27h4v4h-4z" />
      <path fill="#fffaf0" d="M79 28h2v2h-2z" />
      {/* Potted courtyard palms */}
      <path fill="#4e8f55" d="M62 40h10v10H62zM88 38h10v12H88z" />
      <path fill="#7fbf6a" d="M64 38h6v6h-6zM90 36h6v6h-6zM60 44h4v3h-4zM96 43h4v3h-4z" />
      <path fill="#ce6338" d="M63 50h8v12h-8zM89 50h8v12h-8z" />
      <path fill="#9c4325" d="M62 50h10v2H62zM88 50h10v2H88z" />
      {/* Wooden shuttered window & balcony (left) */}
      <path fill="#00766c" d="M12 19h5v24h-5zM36 19h5v24h-5z" />
      <path fill="#0b2231" d="M17 19h19v24H17z" />
      <path fill="#143a4f" d="M19 21h15v20H19z" />
      <path fill="#ffda90" d="M22 25h9v11h-9z" opacity="0.28" />
      <path fill="#6b3f22" d="M9 36h35v3H9zM9 43h35v3H9z" />
      <path fill="#8a5a33" d="M12 39h3v4h-3zM18 39h3v4h-3zM24 39h3v4h-3zM30 39h3v4h-3zM36 39h3v4h-3z" />
      {/* Cascading bougainvillea */}
      <g fill="#4e8f55">
        <path d="M6 16h12v6H6zM8 22h8v8H8zM34 17h11v6H34z" />
      </g>
      <g fill="#e0588a">
        <path d="M5 17h4v4H5zM11 18h5v4h-5zM7 23h5v4H7zM12 27h4v4h-4zM35 18h5v4h-5zM41 20h4v4h-4zM9 31h3v3H9z" />
      </g>
      <path fill="#b83c6b" d="M6 19h2v2H6zM13 20h2v2h-2zM37 20h2v2h-2z" />
      {/* Hydraulic mosaic tile floor */}
      <path fill="#fff4d9" d="M0 64h160v32H0z" />
      <g fill="#183c50">
        <path d="M0 64h16v8H0zM32 64h16v8H32zM64 64h16v8H64zM96 64h16v8H96zM128 64h16v8h-16z" />
        <path d="M16 72h16v8H16zM48 72h16v8H48zM80 72h16v8H80zM112 72h16v8h-16zM144 72h16v8h-16z" />
        <path d="M0 80h16v8H0zM32 80h16v8H32zM64 80h16v8H64zM96 80h16v8H96zM128 80h16v8h-16z" />
        <path d="M16 88h16v8H16zM48 88h16v8H48zM80 88h16v8H80zM112 88h16v8h-16zM144 88h16v8h-16z" />
      </g>
      <g fill="#14968c">
        <path d="M6 66h4v4H6zM38 66h4v4h-4zM70 66h4v4h-4zM102 66h4v4h-4zM134 66h4v4h-4z" />
        <path d="M22 74h4v4h-4zM54 74h4v4h-4zM86 74h4v4h-4zM118 74h4v4h-4zM150 74h4v4h-4z" />
        <path d="M6 82h4v4H6zM38 82h4v4h-4zM70 82h4v4h-4zM102 82h4v4h-4zM134 82h4v4h-4z" />
      </g>
      {/* Wicker rocking chair (left-bottom) */}
      <path fill="#6b3f22" d="M16 55h4v22h-4zM18 53h10v3H18zM20 67h18v4H20zM34 62h4v15h-4zM12 78h30v3H12zM10 76h4v3h-4zM40 76h4v3h-4z" />
      <path fill="#d28f3d" d="M20 56h8v11h-8zM21 67h14v2H21z" />
      <path fill="#f3dfb0" d="M21 58h6v2h-6zM21 62h6v2h-6z" />
      {/* Small side stool & coffee cup */}
      <path fill="#8a5a33" d="M44 70h10v3H44zM45 73h2v7h-2zM51 73h2v7h-2z" />
      <path fill="#fffaf0" d="M47 67h4v3h-4z" />
      <path fill="#4c2b16" d="M48 67h2v1h-2z" />
      {/* Painted colonial niche & clay tinaja (right) */}
      <path fill="#14968c" d="M121 25h28v29h-28z" />
      <path fill="#ffce73" d="M121 25h4v4h-4zM145 25h4v4h-4z" />
      <path fill="#123a4f" d="M124 28h22v24h-22z" />
      <path fill="#62e4d6" d="M126 30h4v4h-4zM134 30h4v4h-4zM142 30h2v4h-2zM130 36h4v4h-4zM138 36h4v4h-4z" opacity="0.55" />
      <path fill="#6b3f22" d="M119 52h32v4h-32z" />
      {/* Clay water jug (tinaja) */}
      <path fill="#ce6338" d="M124 58h14v16h-14zM127 54h8v4h-8zM126 74h10v4h-10z" />
      <path fill="#a94624" d="M124 66h14v3h-14zM126 54h10v2h-10z" />
      <path fill="#e9a94e" d="M126 60h3v5h-3z" />
      {/* Secret bronze iguana knocker on the niche ledge */}
      {!found ? (
        <>
          <path fill="#e9a94e" d="M135 42h6v9h-6z" />
          <path fill="#ffda90" d="M136 43h4v6h-4zM134 49h8v2h-8z" />
          <path className={styles.glint} fill="#fffaf0" d="M138 35h1v5h-1zM136 37h5v1h-5z" />
        </>
      ) : (
        <path fill="#62e4d6" d="M136 48h4v3h-4z" />
      )}
    </svg>
  )
}

function ProjectionScene({ found }: { found: boolean }) {
  return (
    <svg className={styles.scene} viewBox="0 0 160 96" aria-hidden="true" shapeRendering="crispEdges">
      {/* Dark cedar roof trusses (artesonado) */}
      <path fill="#4c2b16" d="M0 0h160v14H0z" />
      <path fill="#6b3f22" d="M0 10h160v4H0zM14 0h6v14h-6zM48 0h6v14h-6zM106 0h6v14h-6zM140 0h6v14h-6z" />
      <path fill="#8a5a33" d="M0 13h160v1H0z" />
      {/* Warm lime-plaster nave walls */}
      <path fill="#f3dfb0" d="M0 14h160v48H0z" />
      <path fill="#ead09b" d="M0 14h160v3H0zM0 59h160v3H0z" />
      {/* Stone pilasters */}
      <path fill="#e9a94e" d="M4 14h8v48H4zM42 14h8v48h-8zM110 14h8v48h-8zM148 14h8v48h-8z" />
      <path fill="#ffce73" d="M4 14h2v48H4zM42 14h2v48h-2zM110 14h2v48h-2zM148 14h2v48h-2z" />
      {/* Hanging nave chandeliers */}
      <path fill="#0b2231" d="M36 14h2v9h-2zM32 23h10v2H32zM122 14h2v9h-2zM118 23h10v2h-10z" />
      <path className={styles.shimmer} fill="#ffda90" d="M33 20h2v3h-2zM39 20h2v3h-2zM119 20h2v3h-2zM125 20h2v3h-2z" />
      {/* Twin Caribbean stained-glass lancet windows (left) */}
      <path fill="#0b2231" d="M16 21h10v29H16zM29 21h10v29H29z" />
      <path fill="#f3dfb0" d="M16 21h2v2h-2zM24 21h2v2h-2zM29 21h2v2h-2zM37 21h2v2h-2z" />
      <path fill="#4fb6e8" d="M18 23h6v8h-6zM31 23h6v8h-6z" />
      <path fill="#e0588a" d="M18 31h6v5h-6zM31 31h6v5h-6z" />
      <path fill="#ffda90" d="M18 36h6v6h-6zM31 36h6v6h-6z" />
      <path fill="#62e4d6" d="M18 42h6v6h-6zM31 42h6v6h-6z" />
      {/* Center sanctuary arch, projection screen & lectern */}
      <path fill="#0b2231" d="M54 19h52v32H54z" />
      <path fill="#f3dfb0" d="M54 19h4v4h-4zM102 19h4v4h-4z" />
      <path fill="#123a4f" d="M57 22h46v26H57z" />
      <path fill="#ffda90" d="M72 30h16v2H72zM68 35h24v2H68z" opacity="0.65" />
      <path fill="#62e4d6" d="M75 40h10v2H75z" opacity="0.55" />
      {/* Altar table & lectern */}
      <path fill="#8a5a33" d="M62 52h36v10H62z" />
      <path fill="#fff4d9" d="M62 52h36v3H62z" />
      <path fill="#ce6338" d="M77 52h6v10h-6z" />
      <path fill="#6b3f22" d="M90 47h8v15h-8z" />
      <path fill="#fffaf0" d="M91 45h6v3h-6z" />
      {/* Tropical sanctuary plants */}
      <path fill="#00766c" d="M53 53h7v9h-7zM100 53h7v9h-7z" />
      <path fill="#7fbf6a" d="M54 50h5v4h-5zM101 50h5v4h-5z" />
      {/* Stone & terracotta nave floor */}
      <path fill="#c9a46b" d="M0 62h160v34H0z" />
      <path fill="#a88350" d="M0 62h160v2H0zM74 64h12v32H74z" />
      {/* Stained-glass light patches on floor */}
      <path fill="#4fb6e8" d="M18 68h10v4H18z" opacity="0.45" />
      <path fill="#ffda90" d="M26 73h12v5H26z" opacity="0.5" />
      <path fill="#e0588a" d="M20 82h10v4H20z" opacity="0.4" />
      {/* Cedar pews */}
      <g fill="#6b3f22">
        <path d="M12 68h56v6H12zM92 68h56v6H92zM6 79h62v7H6zM92 79h62v7H92zM2 90h66v6H2zM92 90h66v6H92z" />
      </g>
      <g fill="#8a5a33">
        <path d="M12 68h56v2H12zM92 68h56v2H92zM6 79h62v2H6zM92 79h62v2H92zM2 90h66v2H2zM92 90h66v2H92z" />
      </g>
      {/* Choir loft / alcove on right */}
      <path fill="#6b3f22" d="M120 35h26v4h-26zM120 48h26v4h-26z" />
      <path fill="#8a5a33" d="M122 39h3v9h-3zM129 39h3v9h-3zM136 39h3v9h-3zM143 39h3v9h-3z" />
      <path fill="#123a4f" d="M124 24h18v11h-18z" />
      <path className={styles.shimmer} fill="#ffda90" d="M132 27h2v4h-2z" />
      {/* Secret bronze choir bell on choir ledge */}
      {!found ? (
        <>
          <path fill="#6b3f22" d="M134 40h2v2h-2z" />
          <path fill="#e9a94e" d="M132 42h6v5h-6zM131 46h8v2h-8z" />
          <path fill="#ffda90" d="M133 42h3v4h-3z" />
          <path className={styles.glint} fill="#fffaf0" d="M135 34h1v5h-1zM133 36h5v1h-5z" />
        </>
      ) : (
        <path fill="#62e4d6" d="M133 45h4v3h-4z" />
      )}
    </svg>
  )
}

function RoomScene({ place, found }: { place: Place; found: boolean }) {
  if (place === "agency") return <AgencyScene found={found} />
  if (place === "residence") return <ResidenceScene found={found} />
  return <ProjectionScene found={found} />
}

type Props = {
  place: Place
  found: boolean
  onFind: () => void
}

export function Interior(props: Props) {
  return <InteriorRoom key={props.place} {...props} />
}

function InteriorRoom({ place, found, onFind }: Props) {
  const { language } = useLanguage()
  const es = language === "es"
  const room = ROOMS[place]
  const secretIndex = room.spots.findIndex((spot) => spot.secret)

  const [index, setIndex] = useState(0)
  const [visited, setVisited] = useState<string[]>([room.spots[0].id])
  const [localFound, setLocalFound] = useState(false)
  const [viewingSecret, setViewingSecret] = useState(false)

  const claimed = useRef(false)
  const spotRefs = useRef<(HTMLButtonElement | null)[]>([])
  const pointRefs = useRef<(HTMLButtonElement | null)[]>([])
  const relicCardRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  const isFound = found || localFound
  const active = room.spots[index]
  const clueSpots = room.spots.filter((spot) => !spot.secret)
  const checkedClues = clueSpots.filter((spot) => visited.includes(spot.id)).length
  const reveal = isFound || checkedClues === clueSpots.length || visited.includes(room.spots[secretIndex].id)
  const showRelicCard = isFound && (viewingSecret || Boolean(active.secret))
  const liveMessage = showRelicCard
    ? `${room.secret.name[language]}. ${room.secret.foundPrompt[language]}`
    : `${active.label[language]}. ${active.description[language]} ${active.clue[language]}`

  function selectSpot(nextIndex: number, focusTarget: "hotspot" | "point" | null = null) {
    const wrapped = (nextIndex + room.spots.length) % room.spots.length
    const spot = room.spots[wrapped]
    setIndex(wrapped)
    setViewingSecret(Boolean(spot.secret) && isFound)
    setVisited((prev) => (prev.includes(spot.id) ? prev : [...prev, spot.id]))
    if (focusTarget === "hotspot") {
      spotRefs.current[wrapped]?.focus()
    } else if (focusTarget === "point") {
      pointRefs.current[wrapped]?.focus()
    }
  }

  function handleNavKey(event: KeyboardEvent, focusTarget: "hotspot" | "point" | null) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault()
      selectSpot(index + 1, focusTarget)
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault()
      selectSpot(index - 1, focusTarget)
    } else if (event.key === "Home") {
      event.preventDefault()
      selectSpot(0, focusTarget)
    } else if (event.key === "End") {
      event.preventDefault()
      selectSpot(room.spots.length - 1, focusTarget)
    }
  }

  function collectSecret() {
    setIndex(secretIndex)
    setViewingSecret(true)
    setVisited((prev) => (prev.includes(room.spots[secretIndex].id) ? prev : [...prev, room.spots[secretIndex].id]))
    if (!claimed.current && !found) {
      claimed.current = true
      setLocalFound(true)
      onFind()
    }
    requestAnimationFrame(() => relicCardRef.current?.focus())
  }

  function toggleRelicView() {
    if (!isFound) return
    if (showRelicCard) {
      setViewingSecret(false)
      if (active.secret) setIndex(0)
    } else {
      setIndex(secretIndex)
      setViewingSecret(true)
      requestAnimationFrame(() => relicCardRef.current?.focus())
    }
  }

  return (
    <section
      className={styles.interior}
      lang={language}
      aria-label={room.eyebrow[language]}
      data-place={place}
      data-found={isFound || undefined}
      data-testid="interior"
    >
      <div className={styles.bar}>
        <div className={styles.meta}>
          <span className={styles.eyebrow}>{room.eyebrow[language]}</span>
          <span className={styles.progress}>
            {es
              ? `Pistas ${checkedClues}/${clueSpots.length} · ${isFound ? "Objeto secreto hallado" : "1 objeto secreto oculto"}`
              : `Clues ${checkedClues}/${clueSpots.length} · ${isFound ? "Secret object found" : "1 hidden secret object"}`}
          </span>
        </div>

        {isFound && (
          <button
            type="button"
            className={styles.relicToggle}
            aria-pressed={showRelicCard}
            data-testid="interior-review-secret"
            onClick={toggleRelicView}
          >
            <span aria-hidden="true">★</span>
            {showRelicCard
              ? (es ? "Seguir explorando" : "Keep exploring")
              : (es ? `Ver objeto: ${room.secret.name.es}` : `View secret: ${room.secret.name.en}`)}
          </button>
        )}
      </div>

      <div
        className={styles.stage}
        role="group"
        aria-label={room.sceneLabel[language]}
        onKeyDown={(event) => handleNavKey(event, "hotspot")}
      >
        <RoomScene place={place} found={isFound} />

        <div className={styles.hotspots}>
          {room.spots.map((spot, spotIndex) => {
            const selected = spotIndex === index
            const seen = visited.includes(spot.id)
            const spotName = spot.secret
              ? (isFound ? room.secret.name[language] : spot.label[language])
              : spot.label[language]
            const badge = spot.secret && reveal ? (isFound ? "★" : "✦") : String(spotIndex + 1)
            const stateHint = spot.secret && reveal
              ? (isFound ? (es ? ", objeto encontrado" : ", secret found") : (es ? ", destello sospechoso" : ", glinting spot"))
              : seen
                ? (es ? ", revisado" : ", checked")
                : ""

            return (
              <button
                key={spot.id}
                ref={(el) => { spotRefs.current[spotIndex] = el }}
                type="button"
                className={styles.spot}
                style={{ "--x": `${spot.x}%`, "--y": `${spot.y}%` } as CSSProperties}
                aria-label={`${spotName}${stateHint}`}
                aria-pressed={selected}
                data-visited={seen && !spot.secret ? "true" : undefined}
                data-secret={spot.secret && reveal ? "true" : undefined}
                data-found={spot.secret && isFound ? "true" : undefined}
                data-testid={`interior-hotspot-${spot.id}`}
                onClick={() => selectSpot(spotIndex)}
              >
                <span className={styles.pin} aria-hidden="true">{badge}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.step}
          aria-label={es ? "Punto anterior" : "Previous point"}
          data-testid="interior-prev"
          onClick={() => selectSpot(index - 1)}
          onKeyDown={(event) => handleNavKey(event, null)}
        >
          <span aria-hidden="true">←</span>
        </button>

        <div
          className={styles.points}
          role="group"
          aria-label={es ? "Puntos de exploración" : "Exploration points"}
          onKeyDown={(event) => handleNavKey(event, "point")}
        >
          {room.spots.map((spot, spotIndex) => {
            const selected = spotIndex === index
            const seen = visited.includes(spot.id)
            const marker = spot.secret && reveal ? (isFound ? "★" : "✦") : seen ? "✓" : `${spotIndex + 1}`
            return (
              <button
                key={spot.id}
                ref={(el) => { pointRefs.current[spotIndex] = el }}
                type="button"
                className={styles.pointBtn}
                aria-pressed={selected}
                data-secret={spot.secret && reveal ? "true" : undefined}
                data-found={spot.secret && isFound ? "true" : undefined}
                data-testid={`interior-point-${spot.id}`}
                onClick={() => selectSpot(spotIndex)}
              >
                <span aria-hidden="true">{marker}</span>
                <span className={styles.pointLabel}>
                  {spot.secret && isFound ? room.secret.name[language] : spot.short[language]}
                </span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className={styles.step}
          aria-label={es ? "Siguiente punto" : "Next point"}
          data-testid="interior-next"
          onClick={() => selectSpot(index + 1)}
          onKeyDown={(event) => handleNavKey(event, null)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <p className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </p>

      <div
        ref={relicCardRef}
        tabIndex={-1}
        className={styles.card}
        aria-labelledby={titleId}
        data-relic={showRelicCard ? "true" : undefined}
        data-testid={showRelicCard ? "interior-secret-card" : "interior-clue-card"}
      >
        {showRelicCard ? (
          <>
            <div className={styles.cardHead}>
              <h3 id={titleId} className={styles.cardTitle}>{room.secret.name[language]}</h3>
              <span className={styles.tag} data-tone="secret">
                {es ? "✓ Encontrado" : "✓ Found"}
              </span>
            </div>
            <div className={styles.relicRow}>
              <SecretArt place={place} />
              <div className={styles.relicBody}>
                <span className={styles.relicSubtitle}>{room.secret.subtitle[language]}</span>
                <p className={styles.copy}><strong>{room.secret.foundPrompt[language]}</strong></p>
                <p className={styles.copy}>{room.secret.story[language]}</p>
              </div>
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondary}
                data-testid="interior-back-explore"
                onClick={() => selectSpot(0)}
              >
                {es ? "Volver a recorrer el interior" : "Explore the interior again"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.cardHead}>
              <h3 id={titleId} className={styles.cardTitle}>{active.label[language]}</h3>
              <span className={styles.tag} data-tone={active.secret ? "secret" : undefined}>
                {active.secret
                  ? (es ? "✦ Algo brilla aquí" : "✦ Something glints here")
                  : (es ? `Punto ${index + 1} de ${room.spots.length}` : `Spot ${index + 1} of ${room.spots.length}`)}
              </span>
            </div>

            <p className={styles.copy}>{active.description[language]}</p>

            <p className={styles.clueBox}>
              <strong>{active.secret ? (es ? "Detalle: " : "Detail: ") : (es ? "Pista: " : "Clue: ")}</strong>
              {active.clue[language]}
            </p>

            <div className={styles.actions}>
              {active.secret ? (
                <button
                  type="button"
                  className={styles.primary}
                  data-testid="interior-collect"
                  onClick={collectSecret}
                >
                  <span aria-hidden="true">★</span>
                  {es ? "Recoger objeto secreto" : "Collect secret object"}
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.secondary}
                  onClick={() => selectSpot(index + 1)}
                >
                  {es ? "Siguiente rincón →" : "Next spot →"}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <p className={styles.kbdHint}>
        {es ? (
          <>Usa <kbd>←</kbd> <kbd>→</kbd> o toca los puntos en la escena para explorar cada rincón.</>
        ) : (
          <>Use <kbd>←</kbd> <kbd>→</kbd> or tap spots in the scene to explore every corner.</>
        )}
      </p>
    </section>
  )
}
