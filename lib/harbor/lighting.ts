import type { District } from "./plaza"

type Point = readonly [number, number]
type Quad = readonly [Point, Point, Point, Point]

type WindowSpec = {
  quad: Quad
  arched?: boolean
  archLift?: number
  intensity?: number
  paneAlpha?: number
  mullions?: readonly [number, number]
  haloRadius?: number
  warmth?: "amber" | "gold" | "honey"
}

type LanternSpec = {
  x: number
  y: number
  radius: number
  core?: number
  strength?: number
  fixture?: "none" | "wall" | "post" | "hanging" | "boat"
  pool?: { x: number; y: number; rx: number; ry: number; strength?: number }
}

type ArchSpill = {
  quad: Quad
  archLift: number
  poolX: number
  poolY: number
  poolRx: number
  poolRy: number
  intensity: number
}

type WaterReflection = {
  x: number
  top: number
  bottom: number
  width: number
  strength: number
  hue?: "amber" | "gold" | "moon"
}

type StringLight = {
  start: Point
  control: Point
  end: Point
  count: number
}

const WIDTH = 1800
const HEIGHT = 1200

const PALETTES = {
  amber: { top: "rgba(218,118,28,0.88)", mid: "rgba(255,184,74,0.92)", bottom: "rgba(255,232,148,0.94)", glow: [255, 176, 68] as const },
  gold: { top: "rgba(232,142,38,0.86)", mid: "rgba(255,204,96,0.92)", bottom: "rgba(255,244,186,0.95)", glow: [255, 198, 92] as const },
  honey: { top: "rgba(198,98,24,0.84)", mid: "rgba(244,158,56,0.88)", bottom: "rgba(255,212,118,0.90)", glow: [248, 158, 58] as const },
}

const PEGASOS_WINDOWS: readonly WindowSpec[] = [
  // Left coral house (balcony windows trimmed above wooden railing)
  { quad: [[27, 326], [61, 309], [61, 355], [27, 372]], intensity: 0.72, mullions: [2, 2], haloRadius: 72, warmth: "honey" },
  { quad: [[109, 286], [143, 269], [143, 320], [109, 337]], intensity: 0.85, mullions: [2, 2], haloRadius: 88, warmth: "amber" },
  { quad: [[106, 456], [144, 437], [144, 502], [106, 521]], intensity: 0.92, mullions: [2, 2], haloRadius: 96, warmth: "amber" },
  // Upper-left teal house (trimmed above wrought-iron balcony rails)
  { quad: [[204, 214], [242, 195], [242, 256], [204, 275]], intensity: 0.82, mullions: [2, 2], haloRadius: 85, warmth: "gold" },
  { quad: [[290, 172], [328, 153], [328, 214], [290, 233]], intensity: 0.86, mullions: [2, 2], haloRadius: 90, warmth: "amber" },
  { quad: [[292, 300], [328, 282], [328, 324], [292, 340]], intensity: 0.50, mullions: [2, 1], haloRadius: 56, warmth: "honey" },
  // Upper-left ochre house
  { quad: [[402, 102], [434, 86], [434, 136], [402, 152]], intensity: 0.62, mullions: [2, 2], haloRadius: 65, warmth: "honey" },
  { quad: [[476, 68], [510, 52], [510, 104], [476, 120]], intensity: 0.78, mullions: [2, 2], haloRadius: 78, warmth: "amber" },
  { quad: [[494, 196], [524, 181], [524, 234], [494, 249]], intensity: 0.88, mullions: [2, 2], haloRadius: 82, warmth: "gold" },
  // Clock tower belfry arches (nestled inside stone openings, preserving architectural pillars)
  { quad: [[649, 152], [659, 155], [659, 171], [649, 168]], arched: true, archLift: 6, intensity: 0.66, paneAlpha: 0.74, haloRadius: 48, warmth: "gold" },
  { quad: [[678, 150], [694, 150], [694, 171], [678, 171]], arched: true, archLift: 8, intensity: 0.80, paneAlpha: 0.82, haloRadius: 68, warmth: "gold" },
  { quad: [[712, 153], [720, 151], [720, 169], [712, 171]], arched: true, archLift: 6, intensity: 0.64, paneAlpha: 0.74, haloRadius: 46, warmth: "gold" },
  // Hero yellow colonial agency (front facade; upper windows trimmed above flower boxes)
  { quad: [[914, 154], [952, 171], [952, 218], [914, 201]], intensity: 0.90, mullions: [2, 2], haloRadius: 104, warmth: "gold" },
  { quad: [[1038, 219], [1088, 242], [1088, 282], [1038, 259]], intensity: 0.94, mullions: [2, 2], haloRadius: 124, warmth: "gold" },
  { quad: [[1184, 257], [1228, 277], [1228, 326], [1184, 306]], intensity: 0.92, mullions: [2, 2], haloRadius: 110, warmth: "amber" },
  { quad: [[914, 328], [955, 348], [955, 403], [914, 383]], arched: true, archLift: 20, intensity: 0.92, mullions: [2, 2], haloRadius: 112, warmth: "amber" },
  { quad: [[1182, 418], [1228, 439], [1228, 495], [1182, 474]], arched: true, archLift: 22, intensity: 0.96, mullions: [2, 2], haloRadius: 120, warmth: "gold" },
  // Hero yellow colonial agency (right side facade)
  { quad: [[1318, 275], [1358, 255], [1358, 308], [1318, 328]], intensity: 0.86, mullions: [2, 2], haloRadius: 96, warmth: "amber" },
  { quad: [[1316, 420], [1356, 400], [1356, 464], [1316, 484]], arched: true, archLift: 20, intensity: 0.90, mullions: [2, 2], haloRadius: 104, warmth: "amber" },
  // Background courtyard & right peach house
  { quad: [[1424, 124], [1454, 110], [1454, 150], [1424, 164]], intensity: 0.56, mullions: [2, 1], haloRadius: 58, warmth: "honey" },
  { quad: [[1518, 122], [1548, 136], [1548, 172], [1518, 158]], intensity: 0.54, mullions: [2, 1], haloRadius: 58, warmth: "honey" },
  { quad: [[1586, 318], [1620, 336], [1620, 382], [1586, 364]], intensity: 0.68, mullions: [2, 2], haloRadius: 72, warmth: "honey" },
  { quad: [[1624, 506], [1668, 529], [1668, 592], [1624, 569]], intensity: 0.95, mullions: [2, 2], haloRadius: 118, warmth: "gold" },
]

const PEGASOS_ARCHES: readonly ArchSpill[] = [
  { quad: [[534, 434], [582, 424], [582, 490], [534, 500]], archLift: 26, poolX: 558, poolY: 510, poolRx: 78, poolRy: 38, intensity: 0.62 },
  { quad: [[664, 404], [722, 396], [722, 474], [664, 482]], archLift: 34, poolX: 696, poolY: 506, poolRx: 126, poolRy: 60, intensity: 0.88 },
  { quad: [[796, 392], [838, 384], [838, 448], [796, 456]], archLift: 24, poolX: 816, poolY: 472, poolRx: 74, poolRy: 36, intensity: 0.62 },
  { quad: [[1426, 434], [1462, 452], [1462, 502], [1426, 484]], archLift: 22, poolX: 1442, poolY: 516, poolRx: 72, poolRy: 36, intensity: 0.66 },
]

const PEGASOS_LANTERNS: readonly LanternSpec[] = [
  // Existing wall lantern beside striped awning on yellow agency
  { x: 1116, y: 421, radius: 172, core: 10, strength: 1.0, fixture: "none", pool: { x: 1068, y: 520, rx: 152, ry: 74, strength: 0.80 } },
  // Flanking sconces on Torre del Reloj gate
  { x: 639, y: 392, radius: 136, core: 8.5, strength: 0.94, fixture: "wall", pool: { x: 642, y: 492, rx: 110, ry: 54, strength: 0.58 } },
  { x: 747, y: 380, radius: 136, core: 8.5, strength: 0.94, fixture: "wall", pool: { x: 748, y: 482, rx: 110, ry: 54, strength: 0.58 } },
  // Cozy hanging lantern under fruit stall umbrella
  { x: 416, y: 486, radius: 140, core: 8, strength: 0.88, fixture: "hanging", pool: { x: 422, y: 562, rx: 124, ry: 58, strength: 0.68 } },
  // Right peach house door lantern
  { x: 1692, y: 556, radius: 152, core: 8.5, strength: 0.94, fixture: "wall", pool: { x: 1682, y: 656, rx: 134, ry: 64, strength: 0.68 } },
  // Left coral house doorway lantern
  { x: 80, y: 492, radius: 130, core: 8, strength: 0.84, fixture: "wall", pool: { x: 86, y: 590, rx: 108, ry: 52, strength: 0.56 } },
  // Harbor pier entrance post lanterns
  { x: 717, y: 842, radius: 178, core: 10, strength: 1.0, fixture: "post", pool: { x: 740, y: 882, rx: 138, ry: 70, strength: 0.72 } },
  { x: 892, y: 842, radius: 178, core: 10, strength: 1.0, fixture: "post", pool: { x: 872, y: 882, rx: 138, ry: 70, strength: 0.72 } },
  // Quay corner post lanterns illuminating bollards, steps, Pegasus & boats
  { x: 306, y: 836, radius: 162, core: 8.5, strength: 0.90, fixture: "post", pool: { x: 294, y: 816, rx: 140, ry: 70, strength: 0.60 } },
  { x: 1488, y: 836, radius: 162, core: 8.5, strength: 0.90, fixture: "post", pool: { x: 1460, y: 818, rx: 140, ry: 70, strength: 0.60 } },
  // Warm sailboat lanterns on the bay
  { x: 222, y: 1076, radius: 98, core: 6.5, strength: 0.82, fixture: "boat" },
  { x: 1592, y: 1084, radius: 98, core: 6.5, strength: 0.82, fixture: "boat" },
]

const PEGASOS_REFLECTIONS: readonly WaterReflection[] = [
  { x: 222, top: 1134, bottom: 1196, width: 32, strength: 0.50, hue: "amber" },
  { x: 368, top: 966, bottom: 1120, width: 42, strength: 0.56, hue: "amber" },
  { x: 656, top: 966, bottom: 1188, width: 48, strength: 0.76, hue: "gold" },
  { x: 954, top: 966, bottom: 1188, width: 48, strength: 0.76, hue: "gold" },
  { x: 1168, top: 970, bottom: 1118, width: 74, strength: 0.30, hue: "amber" },
  { x: 1448, top: 966, bottom: 1126, width: 40, strength: 0.56, hue: "amber" },
  { x: 1592, top: 1140, bottom: 1196, width: 32, strength: 0.50, hue: "amber" },
  // Subtle moonlit bay shimmers
  { x: 528, top: 976, bottom: 1186, width: 68, strength: 0.28, hue: "moon" },
  { x: 1122, top: 984, bottom: 1192, width: 82, strength: 0.28, hue: "moon" },
]

const GETSEMANI_WINDOWS: readonly WindowSpec[] = [
  // Church side nave windows
  { quad: [[268, 134], [289, 145], [289, 178], [268, 167]], arched: true, archLift: 12, intensity: 0.76, haloRadius: 68, warmth: "amber" },
  { quad: [[330, 170], [351, 181], [351, 214], [330, 203]], arched: true, archLift: 12, intensity: 0.78, haloRadius: 68, warmth: "amber" },
  // Church bell tower chambers (translucent backlight so bronze bells stay silhouetted!)
  { quad: [[393, 114], [416, 125], [416, 176], [393, 165]], arched: true, archLift: 13, intensity: 0.80, paneAlpha: 0.56, haloRadius: 72, warmth: "gold" },
  { quad: [[476, 122], [508, 107], [508, 162], [476, 177]], arched: true, archLift: 15, intensity: 0.86, paneAlpha: 0.58, haloRadius: 84, warmth: "gold" },
  { quad: [[392, 244], [417, 256], [417, 312], [392, 300]], arched: true, archLift: 14, intensity: 0.82, paneAlpha: 0.56, haloRadius: 74, warmth: "amber" },
  { quad: [[476, 258], [509, 243], [509, 302], [476, 317]], arched: true, archLift: 15, intensity: 0.88, paneAlpha: 0.60, haloRadius: 88, warmth: "amber" },
  // Church facade main upper arched window & side window
  { quad: [[688, 254], [732, 234], [732, 294], [688, 314]], arched: true, archLift: 24, intensity: 0.96, mullions: [2, 2], haloRadius: 124, warmth: "gold" },
  { quad: [[487, 456], [511, 445], [511, 496], [487, 507]], intensity: 0.84, mullions: [1, 2], haloRadius: 76, warmth: "amber" },
  // Teal residence (front-left facade; upper windows trimmed above flower boxes)
  { quad: [[912, 154], [952, 172], [952, 218], [912, 200]], intensity: 0.90, mullions: [2, 2], haloRadius: 102, warmth: "gold" },
  { quad: [[1038, 223], [1088, 246], [1088, 282], [1038, 259]], intensity: 0.95, mullions: [2, 2], haloRadius: 122, warmth: "gold" },
  { quad: [[1184, 257], [1228, 277], [1228, 326], [1184, 306]], intensity: 0.92, mullions: [2, 2], haloRadius: 108, warmth: "amber" },
  { quad: [[915, 328], [956, 348], [956, 402], [915, 382]], arched: true, archLift: 20, intensity: 0.92, mullions: [2, 2], haloRadius: 112, warmth: "amber" },
  { quad: [[1182, 418], [1228, 439], [1228, 495], [1182, 474]], arched: true, archLift: 22, intensity: 0.96, mullions: [2, 2], haloRadius: 120, warmth: "gold" },
  // Teal residence (right-side facade; trimmed above flower boxes)
  { quad: [[1316, 239], [1358, 219], [1358, 274], [1316, 294]], intensity: 0.88, mullions: [2, 2], haloRadius: 96, warmth: "amber" },
  { quad: [[1406, 197], [1446, 177], [1446, 232], [1406, 252]], intensity: 0.84, mullions: [2, 2], haloRadius: 92, warmth: "honey" },
  { quad: [[1486, 159], [1526, 139], [1526, 194], [1486, 214]], intensity: 0.78, mullions: [2, 2], haloRadius: 84, warmth: "amber" },
  { quad: [[1316, 418], [1356, 398], [1356, 464], [1316, 484]], arched: true, archLift: 20, intensity: 0.92, mullions: [2, 2], haloRadius: 106, warmth: "gold" },
  // Upper-right pink house behind teal building
  { quad: [[1600, 128], [1634, 112], [1634, 180], [1600, 196]], intensity: 0.66, mullions: [2, 2], haloRadius: 72, warmth: "honey" },
  { quad: [[1668, 98], [1700, 83], [1700, 150], [1668, 165]], intensity: 0.64, mullions: [2, 2], haloRadius: 68, warmth: "honey" },
  // Right-foreground yellow house (upper window trimmed above balcony railing)
  { quad: [[1494, 468], [1536, 490], [1536, 540], [1494, 518]], intensity: 0.90, mullions: [2, 2], haloRadius: 106, warmth: "gold" },
  { quad: [[1466, 610], [1504, 630], [1504, 676], [1466, 656]], intensity: 0.94, mullions: [2, 2], haloRadius: 112, warmth: "amber" },
  // Right-foreground coral house (upper windows trimmed above railing)
  { quad: [[1624, 516], [1666, 539], [1666, 592], [1624, 569]], intensity: 0.86, mullions: [2, 2], haloRadius: 96, warmth: "amber" },
  { quad: [[1714, 564], [1756, 587], [1756, 640], [1714, 617]], intensity: 0.84, mullions: [2, 2], haloRadius: 94, warmth: "honey" },
  { quad: [[1712, 718], [1758, 744], [1758, 804], [1712, 778]], intensity: 0.94, mullions: [2, 2], haloRadius: 116, warmth: "gold" },
  // Left mural house & foreground bottom windows
  { quad: [[43, 502], [70, 516], [70, 558], [43, 544]], intensity: 0.86, mullions: [1, 2], haloRadius: 82, warmth: "amber" },
  { quad: [[469, 1138], [496, 1126], [496, 1188], [469, 1198]], intensity: 0.78, mullions: [1, 2], haloRadius: 78, warmth: "honey" },
  { quad: [[1330, 1114], [1358, 1128], [1358, 1182], [1330, 1168]], intensity: 0.82, mullions: [1, 2], haloRadius: 82, warmth: "amber" },
]

const GETSEMANI_LANTERNS: readonly LanternSpec[] = [
  // Existing wall lantern beside teal residence door
  { x: 1128, y: 423, radius: 174, core: 10, strength: 1.0, fixture: "none", pool: { x: 1086, y: 536, rx: 162, ry: 80, strength: 0.80 } },
  // Flanking lanterns on Iglesia de la Santísima Trinidad
  { x: 642, y: 422, radius: 162, core: 9, strength: 0.96, fixture: "wall", pool: { x: 660, y: 575, rx: 156, ry: 76, strength: 0.70 } },
  { x: 778, y: 368, radius: 162, core: 9, strength: 0.96, fixture: "wall", pool: { x: 794, y: 540, rx: 156, ry: 76, strength: 0.70 } },
  // Church side corner lantern greeting the umbrella alley
  { x: 432, y: 504, radius: 148, core: 8.5, strength: 0.90, fixture: "wall", pool: { x: 376, y: 632, rx: 146, ry: 74, strength: 0.68 } },
  // Mural wall lantern illuminating the street art
  { x: 142, y: 542, radius: 148, core: 8, strength: 0.88, fixture: "wall", pool: { x: 136, y: 676, rx: 126, ry: 70, strength: 0.66 } },
  // Right colonial houses doorway lanterns (mounted cleanly on wall pillars above planters)
  { x: 1562, y: 622, radius: 150, core: 8.5, strength: 0.92, fixture: "wall", pool: { x: 1506, y: 742, rx: 146, ry: 70, strength: 0.68 } },
  { x: 1604, y: 668, radius: 140, core: 8, strength: 0.88, fixture: "wall", pool: { x: 1598, y: 802, rx: 136, ry: 64, strength: 0.62 } },
]

const GETSEMANI_STRINGS: readonly StringLight[] = [
  { start: [168, 500], control: [368, 466], end: [548, 342], count: 11 },
  { start: [706, 304], control: [1062, 412], end: [1446, 412], count: 16 },
  { start: [6, 174], control: [118, 152], end: [232, 92], count: 7 },
]

function traceWindow(ctx: CanvasRenderingContext2D, quad: Quad, arched?: boolean, archLift = 18) {
  const [tl, tr, br, bl] = quad
  ctx.beginPath()
  ctx.moveTo(bl[0], bl[1])
  ctx.lineTo(tl[0], tl[1])
  if (arched) {
    const mx = (tl[0] + tr[0]) * 0.5
    const my = (tl[1] + tr[1]) * 0.5 - archLift
    ctx.quadraticCurveTo(mx, my, tr[0], tr[1])
  } else {
    ctx.lineTo(tr[0], tr[1])
  }
  ctx.lineTo(br[0], br[1])
  ctx.closePath()
}

function quadCenter(quad: Quad): Point {
  return [
    (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) * 0.25,
    (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) * 0.25,
  ]
}

function liftDarkness(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, strength: number) {
  ctx.save()
  ctx.globalCompositeOperation = "destination-out"
  ctx.translate(x, y)
  ctx.scale(1, ry / rx)
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
  grad.addColorStop(0, `rgba(0,0,0,${Math.min(0.88, strength)})`)
  grad.addColorStop(0.45, `rgba(0,0,0,${strength * 0.48})`)
  grad.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function warmGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rgb: readonly [number, number, number],
  alpha: number,
) {
  ctx.save()
  ctx.globalCompositeOperation = "source-over"
  ctx.translate(x, y)
  ctx.scale(1, ry / rx)
  const [r, g, b] = rgb
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
  grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`)
  grad.addColorStop(0.36, `rgba(${r},${Math.round(g * 0.85)},${Math.round(b * 0.65)},${alpha * 0.48})`)
  grad.addColorStop(0.72, `rgba(${Math.round(r * 0.92)},${Math.round(g * 0.68)},${Math.round(b * 0.42)},${alpha * 0.16})`)
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function paintNightBase(ctx: CanvasRenderingContext2D, district: District) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT)
  if (district === "pegasos") {
    skyGrad.addColorStop(0, "rgba(6,16,46,0.72)")
    skyGrad.addColorStop(0.32, "rgba(7,19,52,0.64)")
    skyGrad.addColorStop(0.74, "rgba(8,21,54,0.61)")
    skyGrad.addColorStop(0.80, "rgba(5,18,50,0.69)")
    skyGrad.addColorStop(1, "rgba(4,13,40,0.75)")
  } else {
    skyGrad.addColorStop(0, "rgba(6,17,48,0.68)")
    skyGrad.addColorStop(0.45, "rgba(8,20,52,0.62)")
    skyGrad.addColorStop(1, "rgba(6,15,42,0.67)")
  }
  ctx.fillStyle = skyGrad
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // Soft indigo vignette framing edges while keeping walkable center legible
  const vig = ctx.createRadialGradient(WIDTH * 0.5, HEIGHT * 0.54, WIDTH * 0.24, WIDTH * 0.5, HEIGHT * 0.52, WIDTH * 0.68)
  vig.addColorStop(0, "rgba(5,13,36,0)")
  vig.addColorStop(0.72, "rgba(5,13,38,0.12)")
  vig.addColorStop(1, "rgba(3,9,28,0.34)")
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // Feathered midnight sky deepen behind Torre del Reloj (no hard edges) + stars
  if (district === "pegasos") {
    ctx.save()
    ctx.translate(705, 10)
    ctx.scale(1, 118 / 250)
    const skyPatch = ctx.createRadialGradient(0, 0, 20, 0, 0, 250)
    skyPatch.addColorStop(0, "rgba(3,9,28,0.62)")
    skyPatch.addColorStop(0.62, "rgba(4,11,34,0.36)")
    skyPatch.addColorStop(1, "rgba(4,11,34,0)")
    ctx.fillStyle = skyPatch
    ctx.beginPath()
    ctx.arc(0, 0, 250, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    const stars: readonly [number, number, number, number][] = [
      [584, 18, 1.4, 0.74], [622, 34, 1.1, 0.60], [648, 12, 1.5, 0.82],
      [742, 22, 1.6, 0.86], [776, 42, 1.1, 0.64], [802, 14, 1.3, 0.72],
      [838, 30, 1.5, 0.78], [872, 16, 1.2, 0.64], [716, 36, 1.0, 0.54],
    ]
    for (const [sx, sy, sr, sa] of stars) {
      ctx.fillStyle = `rgba(228,240,255,${sa})`
      ctx.beginPath()
      ctx.arc(sx, sy, sr, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function paintWindow(ctx: CanvasRenderingContext2D, spec: WindowSpec) {
  const { quad, arched, archLift = 18, intensity = 0.88, paneAlpha, mullions, haloRadius = 92, warmth = "amber" } = spec
  const palette = PALETTES[warmth]
  const [cx, cy] = quadCenter(quad)

  // Lift blue shadow around window before adding warm glow
  liftDarkness(ctx, cx, cy + 8, haloRadius, haloRadius * 0.82, 0.44 * intensity)
  warmGlow(ctx, cx, cy + 6, haloRadius, haloRadius * 0.84, palette.glow, 0.30 * intensity)

  // Paint perspective-accurate glowing glass pane
  ctx.save()
  traceWindow(ctx, quad, arched, archLift)
  ctx.clip()

  const minY = Math.min(quad[0][1], quad[1][1]) - (arched ? archLift : 0)
  const maxY = Math.max(quad[2][1], quad[3][1])
  const paneGrad = ctx.createLinearGradient(cx, minY, cx, maxY)
  paneGrad.addColorStop(0, palette.top)
  paneGrad.addColorStop(0.54, palette.mid)
  paneGrad.addColorStop(1, palette.bottom)
  ctx.globalAlpha = paneAlpha ?? intensity
  ctx.fillStyle = paneGrad
  ctx.fillRect(
    Math.min(quad[0][0], quad[3][0]) - 2,
    minY - 2,
    Math.max(quad[1][0], quad[2][0]) - Math.min(quad[0][0], quad[3][0]) + 4,
    maxY - minY + 4,
  )

  // Hot interior center highlight
  const inner = ctx.createRadialGradient(cx, cy + (maxY - minY) * 0.14, 1, cx, cy, Math.max(18, (maxY - minY) * 0.65))
  inner.addColorStop(0, "rgba(255,250,214,0.68)")
  inner.addColorStop(0.55, "rgba(255,204,96,0.22)")
  inner.addColorStop(1, "rgba(180,78,12,0)")
  ctx.fillStyle = inner
  ctx.fillRect(cx - 48, minY - 4, 96, maxY - minY + 8)

  // Subtle dark perspective mullions / wrought-iron bars
  if (mullions) {
    const [cols, rows] = mullions
    const [tl, tr, br, bl] = quad
    ctx.strokeStyle = "rgba(48,22,12,0.44)"
    ctx.lineWidth = 1.6
    ctx.beginPath()
    for (let c = 1; c < cols; c++) {
      const t = c / cols
      const tx = tl[0] + (tr[0] - tl[0]) * t
      const ty = tl[1] + (tr[1] - tl[1]) * t - (arched ? archLift * Math.sin(t * Math.PI) * 0.6 : 0)
      const bx = bl[0] + (br[0] - bl[0]) * t
      const by = bl[1] + (br[1] - bl[1]) * t
      ctx.moveTo(tx, ty)
      ctx.lineTo(bx, by)
    }
    for (let r = 1; r < rows; r++) {
      const t = r / rows
      const lx = tl[0] + (bl[0] - tl[0]) * t
      const ly = tl[1] + (bl[1] - tl[1]) * t
      const rx = tr[0] + (br[0] - tr[0]) * t
      const ry = tr[1] + (br[1] - tr[1]) * t
      ctx.moveTo(lx, ly)
      ctx.lineTo(rx, ry)
    }
    ctx.stroke()
  }

  // Warm interior rim around window frame
  ctx.globalAlpha = 0.52 * (paneAlpha ?? intensity)
  ctx.strokeStyle = "rgba(110,48,14,0.55)"
  ctx.lineWidth = 2.0
  traceWindow(ctx, quad, arched, archLift)
  ctx.stroke()
  ctx.restore()

  // Warm illuminated sill highlight
  const [, , br, bl] = quad
  ctx.save()
  ctx.strokeStyle = `rgba(255,214,126,${0.44 * (paneAlpha ?? intensity)})`
  ctx.lineWidth = 2.0
  ctx.lineCap = "round"
  ctx.beginPath()
  ctx.moveTo(bl[0], bl[1] + 1)
  ctx.lineTo(br[0], br[1] + 1)
  ctx.stroke()
  ctx.restore()
}

function paintArchSpill(ctx: CanvasRenderingContext2D, arch: ArchSpill) {
  const [cx, cy] = quadCenter(arch.quad)
  liftDarkness(ctx, cx, cy, 78, 72, 0.50 * arch.intensity)
  ctx.save()
  traceWindow(ctx, arch.quad, true, arch.archLift)
  ctx.clip()
  const grad = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy + 8, 72)
  grad.addColorStop(0, `rgba(255,198,92,${0.58 * arch.intensity})`)
  grad.addColorStop(0.55, `rgba(232,132,38,${0.30 * arch.intensity})`)
  grad.addColorStop(1, "rgba(180,84,18,0.06)")
  ctx.fillStyle = grad
  ctx.fillRect(cx - 80, cy - 85, 160, 170)
  ctx.restore()

  liftDarkness(ctx, arch.poolX, arch.poolY, arch.poolRx, arch.poolRy, 0.54 * arch.intensity)
  warmGlow(ctx, arch.poolX, arch.poolY, arch.poolRx, arch.poolRy, [255, 182, 74], 0.31 * arch.intensity)
}

function paintLanternFixture(ctx: CanvasRenderingContext2D, spec: LanternSpec) {
  const { x, y, fixture = "none" } = spec
  if (fixture === "none") return

  ctx.save()
  ctx.strokeStyle = "rgba(22,16,24,0.88)"
  ctx.fillStyle = "rgba(22,16,24,0.88)"
  ctx.lineWidth = 2
  ctx.lineCap = "round"

  if (fixture === "wall") {
    ctx.beginPath()
    ctx.moveTo(x - 6, y - 10)
    ctx.lineTo(x + 6, y - 10)
    ctx.lineTo(x, y - 15)
    ctx.closePath()
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(x - 5, y + 7)
    ctx.lineTo(x + 5, y + 7)
    ctx.lineTo(x, y + 12)
    ctx.closePath()
    ctx.fill()
  } else if (fixture === "post") {
    ctx.fillRect(x - 7, y + 7, 14, 4)
    ctx.beginPath()
    ctx.moveTo(x - 9, y - 9)
    ctx.lineTo(x + 9, y - 9)
    ctx.lineTo(x, y - 16)
    ctx.closePath()
    ctx.fill()
  } else if (fixture === "hanging") {
    ctx.beginPath()
    ctx.moveTo(x, y - 20)
    ctx.lineTo(x, y - 9)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x - 7, y - 8)
    ctx.lineTo(x + 7, y - 8)
    ctx.lineTo(x, y - 13)
    ctx.closePath()
    ctx.fill()
  } else if (fixture === "boat") {
    ctx.beginPath()
    ctx.moveTo(x - 5, y - 6)
    ctx.lineTo(x + 5, y - 6)
    ctx.lineTo(x, y - 10)
    ctx.closePath()
    ctx.fill()
  }

  const glassGrad = ctx.createRadialGradient(x, y - 1, 1, x, y, 8)
  glassGrad.addColorStop(0, "rgba(255,254,236,0.98)")
  glassGrad.addColorStop(0.55, "rgba(255,212,102,0.94)")
  glassGrad.addColorStop(1, "rgba(240,136,34,0.85)")
  ctx.fillStyle = glassGrad
  ctx.beginPath()
  ctx.moveTo(x - 5, y - 8)
  ctx.lineTo(x + 5, y - 8)
  ctx.lineTo(x + 4, y + 6)
  ctx.lineTo(x - 4, y + 6)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function paintLantern(ctx: CanvasRenderingContext2D, spec: LanternSpec) {
  const { x, y, radius, core = 9, strength = 0.92, pool } = spec

  // 1. Lift ambient darkness around lantern & ground light pool
  liftDarkness(ctx, x, y, radius, radius * 0.88, 0.70 * strength)
  if (pool) {
    liftDarkness(ctx, pool.x, pool.y, pool.rx, pool.ry, 0.58 * (pool.strength ?? 0.65))
    warmGlow(ctx, pool.x, pool.y, pool.rx, pool.ry, [255, 184, 78], 0.27 * (pool.strength ?? 0.65))
  }

  // 2. Wide atmospheric golden halo + crisp inner bloom
  warmGlow(ctx, x, y, radius, radius * 0.9, [255, 178, 68], 0.36 * strength)
  warmGlow(ctx, x, y, radius * 0.38, radius * 0.38, [255, 224, 134], 0.45 * strength)

  // 3. Draw iron fixture / glass body (if added fixture)
  paintLanternFixture(ctx, spec)

  // 4. Hot filament core
  const coreGrad = ctx.createRadialGradient(x, y, 0.5, x, y, core * 1.9)
  coreGrad.addColorStop(0, `rgba(255,253,234,${0.98 * strength})`)
  coreGrad.addColorStop(0.38, `rgba(255,218,116,${0.86 * strength})`)
  coreGrad.addColorStop(0.75, `rgba(255,158,48,${0.32 * strength})`)
  coreGrad.addColorStop(1, "rgba(255,140,32,0)")
  ctx.fillStyle = coreGrad
  ctx.beginPath()
  ctx.arc(x, y, core * 1.9, 0, Math.PI * 2)
  ctx.fill()
}

function paintClockFaces(ctx: CanvasRenderingContext2D) {
  // Front clock face on Torre del Reloj (preserve dial & hands while glowing!)
  liftDarkness(ctx, 691, 226, 22, 22, 0.90)
  warmGlow(ctx, 691, 226, 58, 58, [255, 224, 136], 0.36)
  ctx.save()
  const dial = ctx.createRadialGradient(691, 226, 2, 691, 226, 18)
  dial.addColorStop(0, "rgba(255,248,214,0.44)")
  dial.addColorStop(0.75, "rgba(255,222,138,0.28)")
  dial.addColorStop(1, "rgba(255,190,82,0)")
  ctx.fillStyle = dial
  ctx.beginPath()
  ctx.arc(691, 226, 18, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Side clock face
  liftDarkness(ctx, 629, 218, 12, 18, 0.86)
  warmGlow(ctx, 629, 218, 36, 44, [255, 220, 130], 0.30)
}

function paintWaterReflections(ctx: CanvasRenderingContext2D) {
  ctx.save()
  // Clip strictly to the bay water region (left & right of wooden pier)
  ctx.beginPath()
  ctx.rect(0, 956, 690, HEIGHT - 956)
  ctx.rect(914, 956, WIDTH - 914, HEIGHT - 956)
  ctx.clip()

  for (const ref of PEGASOS_REFLECTIONS) {
    const height = ref.bottom - ref.top
    const isMoon = ref.hue === "moon"
    const rgb = isMoon ? ([186, 224, 255] as const) : ref.hue === "gold" ? ([255, 206, 102] as const) : ([255, 172, 66] as const)

    // Soft underwater glow column
    warmGlow(ctx, ref.x, ref.top + height * 0.44, ref.width * 1.4, height * 0.56, rgb, (isMoon ? 0.16 : 0.26) * ref.strength)

    // Organic horizontal water ripples narrowing & fading with depth
    const bands = Math.max(9, Math.floor(height / 8.5))
    for (let i = 0; i < bands; i++) {
      const t = i / bands
      const y = ref.top + t * height + Math.sin(i * 3.1 + ref.x) * 1.6
      const wave = Math.sin(i * 1.7 + ref.x * 0.04) * (3 + t * 8)
      const w = Math.max(7, ref.width * (1 - t * 0.58) * (0.56 + 0.44 * Math.abs(Math.cos(i * 2.15 + ref.x))))
      const a = ref.strength * (1 - t * 0.76) * (isMoon ? 0.32 : 0.48)
      const h = i % 3 === 0 ? 3.0 : 2.0

      const rx = ref.x + wave
      const grad = ctx.createLinearGradient(rx - w * 0.5, y, rx + w * 0.5, y)
      grad.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`)
      grad.addColorStop(0.28, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`)
      grad.addColorStop(0.5, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a * 1.18})`)
      grad.addColorStop(0.72, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`)
      grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`)
      ctx.fillStyle = grad
      ctx.fillRect(rx - w * 0.5, y, w, h)

      if (!isMoon && i % 4 === 1 && t < 0.7) {
        const hw = w * 0.36
        ctx.fillStyle = `rgba(255,246,204,${a * 0.64})`
        ctx.beginPath()
        ctx.ellipse(rx, y + h * 0.5, hw * 0.5, 1.0, 0, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  ctx.restore()

  // Warm golden reflection sheen down the wet wooden pier planks
  liftDarkness(ctx, 804, 932, 92, 118, 0.34)
  warmGlow(ctx, 804, 924, 96, 128, [255, 186, 82], 0.22)
}

function paintCobbleReflections(ctx: CanvasRenderingContext2D, pools: readonly [number, number, number, number, number][]) {
  for (const [cx, cy, rx, ry, strength] of pools) {
    liftDarkness(ctx, cx, cy, rx, ry, 0.28 * strength)
    warmGlow(ctx, cx, cy, rx, ry, [255, 184, 80], 0.16 * strength)

    for (let i = 0; i < 14; i++) {
      const angle = i * 2.39996 + cx * 0.01
      const dist = Math.sqrt((i + 0.5) / 14)
      const sx = cx + Math.cos(angle) * rx * 0.64 * dist
      const sy = cy + Math.sin(angle) * ry * 0.56 * dist
      const alpha = (1 - dist * 0.65) * 0.22 * strength
      ctx.fillStyle = `rgba(255,222,142,${alpha})`
      ctx.beginPath()
      ctx.ellipse(sx, sy, 9 - dist * 4, 2.2, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function paintStringLights(ctx: CanvasRenderingContext2D, strings: readonly StringLight[]) {
  for (const line of strings) {
    const [x0, y0] = line.start
    const [cx, cy] = line.control
    const [x1, y1] = line.end

    for (let i = 1; i <= line.count; i++) {
      const t = i / (line.count + 1)
      const mt = 1 - t
      const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1
      const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1 + 4

      liftDarkness(ctx, x, y, 32, 32, 0.36)
      warmGlow(ctx, x, y, 30, 30, [255, 202, 98], 0.32)
      ctx.fillStyle = "rgba(255,250,218,0.98)"
      ctx.beginPath()
      ctx.arc(x, y, 2.7, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function paintPegasos(ctx: CanvasRenderingContext2D) {
  paintNightBase(ctx, "pegasos")

  // Subtle moonlight wash on central plaza cobblestones & Pegasus bronze statues
  liftDarkness(ctx, 815, 675, 290, 145, 0.14)
  warmGlow(ctx, 200, 688, 128, 92, [156, 196, 248], 0.10)

  // Subtle warm glow under the yellow agency awning
  liftDarkness(ctx, 1046, 444, 94, 58, 0.38)
  warmGlow(ctx, 1046, 448, 98, 60, [255, 192, 86], 0.26)

  for (const arch of PEGASOS_ARCHES) paintArchSpill(ctx, arch)
  for (const win of PEGASOS_WINDOWS) paintWindow(ctx, win)
  paintClockFaces(ctx)
  for (const lantern of PEGASOS_LANTERNS) paintLantern(ctx, lantern)

  // Warm reflections on plaza flagstones & bay water
  paintCobbleReflections(ctx, [
    [694, 560, 165, 62, 0.65],
    [1086, 568, 185, 68, 0.72],
    [1595, 682, 138, 54, 0.54],
  ])
  paintWaterReflections(ctx)
}

function paintGetsemani(ctx: CanvasRenderingContext2D) {
  paintNightBase(ctx, "getsemani")

  // Gentle cool moonlit lift in center of Plaza de la Trinidad
  liftDarkness(ctx, 845, 815, 310, 165, 0.14)
  warmGlow(ctx, 845, 815, 280, 140, [152, 192, 246], 0.08)

  // Warm under-umbrella glow down the Callejón de las Sombrillas
  liftDarkness(ctx, 205, 365, 188, 132, 0.44)
  warmGlow(ctx, 205, 378, 196, 138, [255, 186, 86], 0.28)

  // Church gable oculus & softly uplighted facade niches + main doorway threshold
  liftDarkness(ctx, 710, 152, 24, 24, 0.68)
  warmGlow(ctx, 710, 152, 42, 42, [255, 208, 104], 0.38)
  ctx.fillStyle = "rgba(255,222,126,0.78)"
  ctx.beginPath()
  ctx.arc(710, 152, 9.5, 0, Math.PI * 2)
  ctx.fill()

  // Warm candlelight in church niches & golden glow across church steps
  warmGlow(ctx, 600, 444, 40, 48, [255, 186, 76], 0.24)
  warmGlow(ctx, 816, 368, 38, 46, [255, 186, 76], 0.24)
  liftDarkness(ctx, 718, 496, 118, 92, 0.44)
  warmGlow(ctx, 718, 512, 126, 94, [255, 188, 82], 0.24)

  for (const win of GETSEMANI_WINDOWS) paintWindow(ctx, win)
  paintStringLights(ctx, GETSEMANI_STRINGS)
  for (const lantern of GETSEMANI_LANTERNS) paintLantern(ctx, lantern)

  // Warm cobblestone reflections across Plaza de la Trinidad
  paintCobbleReflections(ctx, [
    [714, 622, 210, 82, 0.78],
    [1106, 588, 198, 76, 0.76],
    [1515, 764, 175, 72, 0.68],
    [296, 654, 165, 70, 0.66],
  ])
}

export function nightTexture(district: District): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext("2d")
  if (!ctx) return canvas

  if (district === "pegasos") paintPegasos(ctx)
  else if (district === "getsemani") paintGetsemani(ctx)
  else if (district === "sanfelipe") {
    paintNightBase(ctx, district)
    for (const center of [619, 1179]) {
      paintArchSpill(ctx, {
        quad: [[center - 41, 522], [center + 41, 522], [center + 41, 598], [center - 41, 598]],
        archLift: 52, poolX: center, poolY: 620, poolRx: 148, poolRy: 76, intensity: 1,
      })
      for (const offset of [-86, 86]) {
        paintLantern(ctx, { x: center + offset, y: 505, radius: 165, core: 12,
          pool: { x: center + offset, y: 628, rx: 92, ry: 65 } })
      }
    }
    for (const [x, y] of [[314, 179], [467, 182], [1331, 181], [1503, 179], [1497, 1016]]) {
      warmGlow(ctx, x, y, 65, 76, [255, 191, 94], .45)
      ctx.fillStyle = "#ffd786"
      ctx.fillRect(x - 3, y - 10, 6, 20)
    }
    paintCobbleReflections(ctx, [[619, 632, 152, 91, .7], [1179, 632, 152, 91, .7]])
  } else {
    ctx.fillStyle = "rgba(9, 13, 39, .32)"
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    for (const x of [580, 900, 1220]) warmGlow(ctx, x, 534, 172, 130, [255, 181, 83], .24)
  }

  return canvas
}
