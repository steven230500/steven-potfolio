// Archivo subterráneo de San Felipe: bóveda de piedra coralina pintada píxel a píxel
// a 450x300 y escalada x4 (vecino más cercano) hasta el escenario de 1800x1200.

type RGB = readonly [number, number, number]
type Light = { x: number; y: number; r: number; s: number }

const W = 450
const H = 300
const SCALE = 4
const BACK = 112 // pie del muro del fondo
const FRONT = 252 // borde del muro sur
const WALL_L = 62 // esquina izquierda del fondo
const SLOPE = 48 / 140 // retroceso de los muros laterales por cada píxel de profundidad
const WALL_H = 86
const DESK_BASE = 150 // borde inferior de los escritorios (600 escalado)
const STATIONS = { agenda: 145, botica: 225, chest: 305 }
const STAIR_X = 225

const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
]

const C = {
  void: rgb("#1a100b"),
  ink: rgb("#24150d"),
  stone: rgb("#c9a26a"),
  stoneLight: rgb("#e2c38c"),
  stoneDark: rgb("#987247"),
  mortar: rgb("#6a4a2c"),
  floor: rgb("#a9855a"),
  grout: rgb("#4f3720"),
  wood: rgb("#7a4626"),
  woodLight: rgb("#a2643a"),
  woodDark: rgb("#4a2814"),
  woodDeep: rgb("#2e180c"),
  iron: rgb("#36302f"),
  ironLight: rgb("#6e655e"),
  gold: rgb("#e2ae2e"),
  goldLight: rgb("#ffe486"),
  goldDark: rgb("#9a6b12"),
  red: rgb("#b3242b"),
  redLight: rgb("#e2504c"),
  redDark: rgb("#721319"),
  teal: rgb("#22a598"),
  tealLight: rgb("#74dccb"),
  tealDark: rgb("#126760"),
  indigo: rgb("#2f3d6e"),
  indigoLight: rgb("#50639e"),
  cream: rgb("#f1e3bd"),
  parchment: rgb("#dcc48e"),
  parchmentDark: rgb("#a88d55"),
  sea: rgb("#5f9692"),
  land: rgb("#b0a464"),
  green: rgb("#3f7a4a"),
  greenLight: rgb("#6fae6a"),
  amber: rgb("#cf8424"),
  clay: rgb("#b45a32"),
  clayLight: rgb("#d8804f"),
  clayDark: rgb("#7a3418"),
  flameOuter: rgb("#e65a1c"),
  flame: rgb("#ffb43c"),
  flameCore: rgb("#fff3b8"),
  web: rgb("#e8dcc4"),
}

let pixels = new Uint8ClampedArray(0)
let emissive = new Uint8Array(0)
let lights: Light[] = []

function hash(x: number, y: number, seed = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed, 982451653)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

const shade = (c: RGB, f: number): RGB => [c[0] * f, c[1] * f, c[2] * f]
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

function put(x: number, y: number, c: RGB, glow = false) {
  x = Math.floor(x)
  y = Math.floor(y)
  if (x < 0 || y < 0 || x >= W || y >= H) return
  const i = (y * W + x) * 3
  pixels[i] = c[0]
  pixels[i + 1] = c[1]
  pixels[i + 2] = c[2]
  emissive[y * W + x] = glow ? 1 : 0
}

function get(x: number, y: number): RGB {
  x = Math.max(0, Math.min(W - 1, Math.floor(x)))
  y = Math.max(0, Math.min(H - 1, Math.floor(y)))
  const i = (y * W + x) * 3
  return [pixels[i], pixels[i + 1], pixels[i + 2]]
}

function rect(x: number, y: number, w: number, h: number, c: RGB, glow = false) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, c, glow)
}

function darken(x: number, y: number, w: number, h: number, f: number) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, shade(get(i, j), f))
}

function blend(x: number, y: number, c: RGB, a: number) {
  put(x, y, mix(get(x, y), c, a))
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, glow = false) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx
      const dy = (y + 0.5 - cy) / ry
      if (dx * dx + dy * dy <= 1) put(x, y, c, glow)
    }
  }
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGB, every = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
  for (let s = 0; s <= steps; s++) {
    if (s % every) continue
    put(Math.round(x0 + ((x1 - x0) * s) / steps), Math.round(y0 + ((y1 - y0) * s) / steps), c)
  }
}

// Geometría de la sala
const leftEdge = (y: number) => (y <= BACK ? WALL_L : WALL_L - (y - BACK) * SLOPE)
const rightEdge = (y: number) => W - leftEdge(y)
const vaultTop = (x: number) => {
  const u = (x - W / 2) / 178
  return 12 + 28 * (1 - Math.sqrt(Math.max(0, 1 - u * u)))
}

// Sillería: bloques escalonados con junta, bisel y poros de piedra coralina
function masonry(u: number, v: number, base: RGB, bw = 18, bh = 8, seed = 1): RGB {
  const row = Math.floor(v / bh)
  const within = v - row * bh
  const offset = row % 2 ? bw / 2 : 0
  const col = Math.floor((u + offset) / bw)
  const along = u + offset - col * bw
  if (within >= bh - 1 || along < 1) return C.mortar
  let tone = 0.86 + 0.24 * hash(col, row, seed)
  if (within >= bh - 2) tone *= 1.1
  else if (within < 1) tone *= 0.86
  if (along < 2) tone *= 1.06
  else if (along > bw - 1) tone *= 0.9
  if (hash(Math.floor(u), Math.floor(v), seed + 7) < 0.06) tone *= 0.82
  return shade(base, tone)
}

function paintCeiling() {
  for (let y = 0; y < BACK; y++) {
    for (let x = 0; x < W; x++) {
      const depth = vaultTop(x) - y
      if (depth < 0) continue
      const c = masonry(x, depth + 3, C.stoneDark, 16, 6, 3)
      put(x, y, shade(c, Math.max(0.36, 0.78 - depth * 0.016)))
    }
  }
  // Arco fajón que enmarca el muro del fondo
  for (let x = 0; x < W; x++) {
    const top = vaultTop(x)
    for (let d = 1; d <= 5; d++) {
      const y = Math.floor(top - d)
      const joint = Math.floor(x / 11) !== Math.floor((x + 1) / 11)
      const c = d === 5 ? C.mortar : d === 1 ? C.stoneDark : joint ? C.mortar : d === 4 ? C.stoneLight : C.stone
      put(x, y, shade(c, 0.88))
    }
  }
}

function paintBackWall() {
  for (let x = WALL_L; x < W - WALL_L; x++) {
    for (let y = Math.ceil(vaultTop(x)); y < BACK; y++) {
      const c = masonry(x, BACK - 1 - y, C.stone)
      const top = Math.min(1, (y - vaultTop(x)) / 18)
      put(x, y, shade(c, (BACK - y < 9 ? 0.86 : 1) * (0.78 + 0.22 * top)))
    }
  }
  for (let y = 0; y < BACK; y++) {
    put(WALL_L, y, C.mortar)
    put(W - WALL_L - 1, y, C.mortar)
  }
}

function paintSideWalls() {
  for (let y = 0; y < FRONT; y++) {
    const edge = leftEdge(y)
    for (let x = 0; x < W / 2; x++) {
      if (x >= edge) break
      const t = (WALL_L - x) / SLOPE
      const h = BACK + t - y
      if (h > WALL_H || h < 0) continue
      for (const side of [0, 1]) {
        const px = side ? W - 1 - x : x
        let c = sideDecor(t, h, side) ?? shade(masonry(t, h, C.stone, 34, 9, side + 11), 0.76)
        if (h < 4) c = shade(c, 0.82)
        c = shade(c, 0.78 + 0.22 * Math.min(1, (WALL_H - h) / 30))
        put(px, y, c)
      }
    }
  }
}

// Tapices-alfombra colgados en los muros laterales: índigo al oeste, rojo al este
function sideDecor(t: number, h: number, side: number): RGB | null {
  const field = side ? C.red : C.tealDark
  const accent = side ? C.redDark : C.indigo
  if (t < 14 || t > 72 || h < 26 || h > 70) return null
  const u = t - 14
  const v = h - 26
  if (h < 28 && Math.floor(t) % 2 === 0) return C.cream
  if (u < 3 || u > 55 || v < 4 || v > 41) return side ? C.indigo : C.redDark
  if (u < 4 || u > 54 || v < 5 || v > 40) return C.gold
  const du = Math.abs(u - 29)
  const dv = Math.abs(v - 22.5)
  if (du / 18 + dv / 12 < 1) return du / 18 + dv / 12 > 0.82 ? C.gold : du / 18 + dv / 12 < 0.35 ? C.goldLight : C.indigo
  return (Math.floor(u) + Math.floor(v)) % 7 === 0 ? accent : field
}

function paintFloor() {
  for (let y = BACK; y < FRONT; y++) {
    const l = leftEdge(y)
    const r = rightEdge(y)
    for (let x = Math.floor(l); x < Math.ceil(r); x++) {
      const v = y - BACK
      const row = Math.floor(v / 11)
      const within = v % 11
      const u = x + 1000 + (row % 2) * 13
      const col = Math.floor(u / 26)
      const along = u % 26
      let c: RGB
      if (within === 10 || along === 0) c = C.grout
      else {
        let tone = 0.84 + 0.24 * hash(col, row, 5)
        if (within === 0 || along === 1) tone *= 1.1
        if (within === 9) tone *= 0.88
        if (hash(x, y, 9) < 0.05) tone *= 0.85
        c = shade(C.floor, tone)
        if (hash(col, row, 6) < 0.16 && along === 5 + within && within > 1 && within < 8) c = C.grout
      }
      let f = 1
      if (y < BACK + 7) f *= 0.62 + 0.054 * (y - BACK)
      const near = Math.min(x - l, r - x)
      if (near < 6) f *= 0.66 + 0.056 * near
      put(x, y, shade(c, f))
    }
  }
}

function paintPilaster(cx: number) {
  for (let y = 30; y < BACK; y++) {
    const capital = y < 38 || y >= BACK - 9
    const half = capital ? 10 : 8
    for (let x = cx - half; x <= cx + half; x++) {
      let c = C.stoneLight
      if (y === 37 || y === BACK - 9 || y === 30) c = C.mortar
      else if (!capital && (BACK - y) % 13 === 0) c = C.stone
      if (x === cx - half) c = shade(C.stoneLight, 1.06)
      if (x === cx + half || x === cx + half - 1) c = C.stoneDark
      put(x, y, shade(c, hash(x, y, 4) < 0.05 ? 0.86 : 1))
    }
    darken(cx + half + 1, y, 2, 1, 0.75)
  }
}

function paintTorch(x: number, y: number) {
  rect(x - 3, y + 12, 7, 7, C.iron)
  rect(x - 2, y + 13, 1, 1, C.ironLight)
  rect(x + 2, y + 17, 1, 1, C.ironLight)
  rect(x - 1, y + 4, 3, 12, C.wood)
  rect(x + 1, y + 4, 1, 12, C.woodDark)
  rect(x - 3, y + 2, 7, 3, C.iron)
  rect(x - 3, y + 2, 7, 1, C.ironLight)
  flame(x, y, 1)
  lights.push({ x, y: y - 2, r: 120, s: 0.78 })
}

function flame(x: number, y: number, size: number) {
  ellipse(x + 0.5, y - 2 * size, 3.4 * size, 5.5 * size, C.flameOuter, true)
  ellipse(x + 0.5, y - 1.4 * size, 2.4 * size, 4 * size, C.flame, true)
  ellipse(x + 0.5, y - 0.6 * size, 1.2 * size, 2.4 * size, C.flameCore, true)
  put(x, y - 8 * size, C.flameOuter, true)
  put(x + 1, y - 7 * size, C.flame, true)
  for (let i = 1; i < 9; i++) {
    const a = 0.34 - i * 0.035
    for (let k = 0; k < 18; k++) {
      const ang = (k / 18) * Math.PI * 2
      blend(x + Math.cos(ang) * (4 + i) * size, y - 2 * size + Math.sin(ang) * (5 + i) * size, C.flame, Math.max(0, a))
    }
  }
}

function candle(x: number, y: number, height: number) {
  ellipse(x + 0.5, y + 0.5, 4, 1.6, C.goldDark)
  rect(x - 3, y - 1, 7, 1, C.gold)
  rect(x - 1, y - height, 3, height, C.cream)
  rect(x + 1, y - height, 1, height, C.parchmentDark)
  put(x, y - height - 1, C.ink)
  ellipse(x + 0.5, y - height - 3, 1.5, 2.6, C.flame, true)
  put(x, y - height - 3, C.flameCore, true)
  lights.push({ x, y: y - height - 3, r: 46, s: 0.42 })
}

function alcove(cx: number, top = 46, half = 25) {
  const archY = top + half
  const inside = (x: number, y: number, r: number) =>
    Math.abs(x + 0.5 - cx) <= r && y < BACK && (y >= archY || (x + 0.5 - cx) ** 2 + (y + 0.5 - archY) ** 2 <= r * r)
  for (let y = top - 6; y < BACK; y++) {
    for (let x = cx - half - 6; x <= cx + half + 6; x++) {
      if (inside(x, y, half)) {
        const v = y - top
        let c = shade(masonry(x, BACK - y, C.stoneDark, 14, 7, 21), 0.62)
        if (x < cx - half + 4) c = shade(c, 1.28)
        if (x > cx + half - 3) c = shade(c, 0.78)
        if (v < 10) c = shade(c, 0.7 + v * 0.03)
        put(x, y, c)
      } else if (inside(x, y, half + 5)) {
        const ang = Math.atan2(y + 0.5 - archY, x + 0.5 - cx)
        const joint = y < archY ? Math.abs(((ang * 180) / Math.PI + 360) % 16) < 1.6 : (BACK - y) % 9 === 0
        const ring = Math.hypot(x + 0.5 - cx, y + 0.5 - archY)
        const outer = y < archY ? ring > half + 4 : Math.abs(x + 0.5 - cx) > half + 4
        put(x, y, joint || outer ? C.mortar : shade(C.stoneLight, 0.92 + 0.12 * hash(x >> 2, y >> 2, 8)))
      }
    }
  }
  return archY
}

function paintMapAlcove(cx: number) {
  alcove(cx)
  const x0 = cx - 17
  const y0 = 58
  for (let y = 0; y < 34; y++) {
    for (let x = 0; x < 35; x++) {
      const coastline = 11 + 5 * Math.sin(y * 0.34) + 3 * Math.sin(y * 0.95 + 1)
      const island = (x - 24) ** 2 / 22 + (y - 13) ** 2 / 8 < 1
      const land = x < coastline || island
      let c = land ? C.parchment : mix(C.parchment, C.sea, 0.42)
      if (Math.abs(x - coastline) < 0.9 || (island && (x - 24) ** 2 / 22 + (y - 13) ** 2 / 8 > 0.6)) c = C.parchmentDark
      if (x % 9 === 4 || y % 9 === 4) c = shade(c, 0.9)
      const edge = Math.min(x, y, 34 - x, 33 - y)
      if (edge < 2 && hash(x, y, 31) < 0.5) c = shade(C.parchmentDark, 0.8)
      put(x0 + x, y0 + y, c)
    }
  }
  // Rosa de los vientos y ruta punteada
  const rx = x0 + 27
  const ry = y0 + 25
  line(rx - 4, ry, rx + 4, ry, C.redDark)
  line(rx, ry - 4, rx, ry + 4, C.redDark)
  line(rx - 2, ry - 2, rx + 2, ry + 2, C.goldDark)
  line(rx - 2, ry + 2, rx + 2, ry - 2, C.goldDark)
  put(rx, ry, C.gold)
  put(rx, ry - 5, C.red)
  for (let s = 0; s < 22; s += 2) {
    const x = x0 + 31 - s * 0.85
    const y = y0 + 31 - s * 0.7 - 3 * Math.sin(s * 0.3)
    put(x, y, C.red)
  }
  ellipse(x0 + 12.5, y0 + 9.5, 1.6, 1.6, C.red)
  // Varas de madera
  for (const y of [y0 - 2, y0 + 34]) {
    rect(x0 - 3, y, 41, 2, C.wood)
    rect(x0 - 3, y, 41, 1, C.woodLight)
    rect(x0 - 4, y, 2, 2, C.gold)
    rect(x0 + 37, y, 2, 2, C.gold)
  }
  line(x0 + 2, y0 - 2, cx, y0 - 9, C.ink)
  line(x0 + 32, y0 - 2, cx, y0 - 9, C.ink)
  put(cx, y0 - 10, C.ironLight)
}

function jar(x: number, base: number, w: number, h: number, body: RGB, band: RGB | null, lid: RGB) {
  rect(x, base - h, w, h, body)
  rect(x, base - h, 1, h, mix(body, C.cream, 0.4))
  rect(x + w - 1, base - h, 1, h, shade(body, 0.62))
  if (band) rect(x, base - Math.floor(h * 0.6), w, 2, band)
  rect(x - 1, base - h - 2, w + 2, 2, lid)
  rect(x + 1, base - h - 3, w - 2, 1, shade(lid, 1.2))
  rect(x, base, w, 1, shade(body, 0.4))
}

function paintJarAlcove(cx: number) {
  alcove(cx)
  for (const shelf of [72, 92]) {
    rect(cx - 25, shelf, 51, 3, C.wood)
    rect(cx - 25, shelf, 51, 1, C.woodLight)
    rect(cx - 25, shelf + 3, 51, 1, C.woodDeep)
  }
  const rows: [number, number, number, RGB, RGB | null, RGB][][] = [
    [
      [-21, 7, 11, C.teal, C.goldLight, C.tealDark],
      [-12, 6, 8, C.cream, C.indigo, C.indigo],
      [-4, 5, 12, C.amber, null, C.woodDark],
      [3, 7, 10, C.cream, C.teal, C.tealDark],
      [12, 6, 13, C.green, null, C.woodDark],
    ],
    [
      [-20, 6, 12, C.cream, C.indigo, C.indigoLight],
      [-12, 8, 9, C.tealLight, C.tealDark, C.teal],
      [-1, 5, 7, C.redDark, null, C.goldDark],
      [6, 7, 11, C.teal, C.cream, C.tealDark],
      [15, 5, 8, C.cream, C.red, C.redDark],
    ],
  ]
  rows.forEach((row, i) => {
    const base = i ? 91 : 71
    for (const [dx, w, h, body, band, lid] of row) jar(cx + dx, base, w, h, body, band, lid)
  })
}

function paintVaultAlcove(cx: number) {
  const archY = alcove(cx)
  // Montones de oro detrás de la reja
  ellipse(cx - 9, 106, 12, 7, C.goldDark)
  ellipse(cx + 10, 108, 10, 5, C.goldDark)
  for (let i = 0; i < 70; i++) {
    const x = cx - 20 + Math.floor(hash(i, 1, 41) * 40)
    const y = 98 + Math.floor(hash(i, 2, 41) * 14)
    if (get(x, y)[0] > 120) put(x, y, hash(i, 3, 41) < 0.4 ? C.goldLight : C.gold)
  }
  for (let y = 46; y < BACK; y++) {
    for (let x = cx - 25; x <= cx + 25; x++) {
      const inArch = y >= archY || (x + 0.5 - cx) ** 2 + (y + 0.5 - archY) ** 2 <= 625
      if (!inArch) continue
      const bar = (x - cx + 100) % 6 === 0
      const band = y === archY || y === archY + 1 || y === 96 || y === 97
      if (bar || band) put(x, y, band && x % 6 === 3 ? C.ironLight : bar && (x - cx + 100) % 12 === 0 ? C.ironLight : C.iron)
    }
  }
}

function bookshelf(x0: number, x1: number, top = 36, base = 118) {
  rect(x0 - 1, top - 5, x1 - x0 + 2, 5, C.woodLight)
  rect(x0 - 1, top - 5, x1 - x0 + 2, 1, C.ink)
  rect(x0 - 2, top, x1 - x0 + 4, 3, C.wood)
  rect(x0 - 2, top + 2, x1 - x0 + 4, 1, C.woodDark)
  rect(x0, top + 3, x1 - x0, base - top - 3, C.woodDeep)
  const palette = [C.red, C.indigo, C.tealDark, C.wood, C.green, C.goldDark, C.redDark, C.indigoLight, C.clay]
  for (let shelf = 0; shelf < 4; shelf++) {
    const floor = top + 3 + (shelf + 1) * 18
    let x = x0 + 3
    while (x < x1 - 4) {
      const w = 2 + Math.floor(hash(x, shelf, 51) * 3)
      const kind = hash(x, shelf, 52)
      if (kind < 0.1) {
        x += 3
        continue
      }
      if (kind > 0.9 && x + 7 < x1 - 3) {
        for (let k = 0; k < 3; k++) {
          ellipse(x + 2.5 + (k % 2) * 3, floor - 2.5 - Math.floor(k / 2) * 4, 2.2, 2.2, C.cream)
          put(x + 2 + (k % 2) * 3, floor - 3 - Math.floor(k / 2) * 4, C.parchmentDark)
        }
        x += 8
        continue
      }
      const h = 10 + Math.floor(hash(x, shelf, 53) * 5)
      const c = palette[Math.floor(hash(x, shelf, 54) * palette.length)]
      rect(x, floor - h, w, h, c)
      rect(x, floor - h, 1, h, mix(c, C.cream, 0.35))
      rect(x, floor - h + 2, w, 1, C.gold)
      if (h > 12) rect(x, floor - 3, w, 1, C.gold)
      x += w
    }
    rect(x0, floor, x1 - x0, 2, C.wood)
    rect(x0, floor, x1 - x0, 1, C.woodLight)
  }
  rect(x0 - 3, top, 3, base - top, C.wood)
  rect(x1, top, 3, base - top, C.woodDark)
  rect(x0 - 3, top, 1, base - top, C.woodLight)
  rect(x0 - 3, base - 5, x1 - x0 + 6, 5, C.woodDark)
  rect(x0 - 3, base - 5, x1 - x0 + 6, 1, C.wood)
  darken(x0 - 3, base, x1 - x0 + 7, 3, 0.68)
}

function desk(cx: number) {
  const x0 = cx - 34
  const x1 = cx + 34
  darken(x0 + 1, DESK_BASE, x1 - x0 + 2, 2, 0.6)
  darken(x0 + 2, DESK_BASE + 2, x1 - x0, 2, 0.8)
  for (let y = 124; y < 139; y++) {
    for (let x = x0; x <= x1; x++) {
      const plank = Math.floor((y - 124) / 5)
      let c = shade(C.woodLight, 0.86 + 0.1 * hash(Math.floor(x / 7), plank, 61))
      if ((y - 124) % 5 === 4) c = C.wood
      if (hash(x, y, 62) < 0.08) c = shade(c, 0.88)
      put(x, y, c)
    }
  }
  rect(x0, 123, x1 - x0 + 1, 1, C.ink)
  rect(x0 + 1, 124, x1 - x0 - 1, 1, mix(C.woodLight, C.cream, 0.3))
  rect(x0, 139, x1 - x0 + 1, 1, mix(C.woodLight, C.cream, 0.25))
  rect(x0, 140, x1 - x0 + 1, 1, C.woodDark)
  rect(x0, 141, x1 - x0 + 1, 8, C.wood)
  for (const dx of [-25, 3]) {
    rect(cx + dx, 142, 22, 6, C.woodDark)
    rect(cx + dx + 1, 142, 20, 5, shade(C.wood, 1.08))
    rect(cx + dx + 1, 142, 20, 1, C.woodLight)
    rect(cx + dx + 9, 144, 4, 1, C.gold)
    put(cx + dx + 10, 145, C.goldDark)
    put(cx + dx + 11, 145, C.goldDark)
  }
  for (const lx of [x0, x1 - 4]) {
    rect(lx, 140, 5, 10, C.woodDark)
    rect(lx + 1, 140, 3, 9, C.wood)
    rect(lx + 1, 140, 1, 9, C.woodLight)
  }
  rect(x0, DESK_BASE - 1, x1 - x0 + 1, 1, C.woodDeep)
  rect(x0 - 1, 123, 1, DESK_BASE - 123, C.ink)
  rect(x1 + 1, 123, 1, DESK_BASE - 123, C.ink)
}

function paintAgenda(cx: number) {
  // Hojas sueltas bajo el tintero
  for (let y = 0; y < 9; y++) rect(cx + 11 + Math.floor(y / 4), 127 + y, 16, 1, y === 8 ? C.parchmentDark : C.cream)
  line(cx + 14, 129, cx + 24, 129, C.parchmentDark, 2)
  line(cx + 14, 131, cx + 22, 131, C.parchmentDark, 2)
  // Agenda roja con esquineras doradas
  const bx = cx - 17
  const by = 118
  const bw = 30
  const bh = 15
  rect(bx + 1, by + bh, bw, 3, C.cream)
  for (let x = bx + 2; x < bx + bw; x += 2) put(x, by + bh + 1, C.parchmentDark)
  rect(bx + bw, by + 2, 2, bh + 1, C.cream)
  rect(bx + bw + 1, by + 2, 1, bh + 1, C.parchmentDark)
  rect(bx, by, bw, bh, C.red)
  rect(bx, by, bw, 1, C.redLight)
  rect(bx, by, 1, bh, C.redLight)
  rect(bx, by + bh - 1, bw, 1, C.redDark)
  rect(bx + bw - 1, by, 1, bh, C.redDark)
  for (let x = bx + 5; x < bx + bw - 5; x++) {
    put(x, by + 4, C.redDark)
    put(x, by + bh - 5, C.redDark)
  }
  for (let y = by + 4; y < by + bh - 4; y++) {
    put(bx + 5, y, C.redDark)
    put(bx + bw - 6, y, C.redDark)
  }
  ellipse(bx + bw / 2 - 2, by + bh / 2, 2.5, 2, C.gold)
  put(bx + bw / 2 - 3, by + bh / 2 - 1, C.goldLight)
  for (const [x, y, sx, sy] of [
    [bx, by, 1, 1],
    [bx + bw - 1, by, -1, 1],
    [bx, by + bh - 1, 1, -1],
    [bx + bw - 1, by + bh - 1, -1, -1],
  ]) {
    put(x, y, C.goldLight)
    put(x + sx, y, C.gold)
    put(x + 2 * sx, y, C.gold)
    put(x, y + sy, C.gold)
    put(x + sx, y + sy, C.goldDark)
    put(x, y + 2 * sy, C.gold)
  }
  rect(bx + bw - 8, by, 2, bh + 3, C.redDark)
  // Cinta marcapáginas sobre el canto del escritorio
  rect(bx + 9, by + bh + 2, 2, 7, C.gold)
  put(bx + 9, by + bh + 9, C.goldDark)
  put(bx + 10, by + bh + 8, C.goldDark)
  // Tintero y pluma
  ellipse(cx + 24.5, 131.5, 4, 3, C.ink)
  ellipse(cx + 24.5, 130, 2.5, 1.2, C.indigo)
  put(cx + 23, 130, C.indigoLight)
  for (let s = 0; s < 16; s++) {
    const x = cx + 25 - s * 0.45
    const y = 129 - s
    put(x, y, C.parchmentDark)
    if (s > 4) {
      const span = Math.round(Math.sin(((s - 4) / 12) * Math.PI) * 2.6)
      for (let k = 1; k <= span; k++) {
        put(x - k, y + 1, C.cream)
        put(x + k, y + 1, k === span ? C.parchmentDark : C.cream)
      }
    }
  }
  candle(cx - 26, 131, 8)
}

function paintBotica(cx: number) {
  // Frascos y mortero a los lados de la botica
  rect(cx - 30, 118, 5, 16, C.green)
  rect(cx - 30, 118, 1, 16, C.greenLight)
  rect(cx - 29, 114, 3, 4, C.green)
  rect(cx - 29, 112, 3, 2, C.woodLight)
  ellipse(cx - 21.5, 130.5, 3.5, 3.5, C.amber)
  put(cx - 23, 129, C.goldLight)
  rect(cx - 22, 125, 2, 3, C.amber)
  ellipse(cx + 26.5, 129.5, 6, 4, C.stoneLight)
  ellipse(cx + 26.5, 128, 4.5, 1.8, C.stoneDark)
  line(cx + 27, 128, cx + 32, 119, C.stone)
  line(cx + 28, 128, cx + 33, 119, C.stoneLight)
  // Botica turquesa de gavetas
  const x0 = cx - 18
  const x1 = cx + 18
  for (let y = 86; y < 92; y++) {
    const inset = Math.max(0, Math.round(Math.abs(y - 89) > 1 ? (92 - y) * 1.6 : 0))
    rect(x0 + 6 + inset, y, x1 - x0 - 11 - inset * 2, 1, y === 86 ? C.tealLight : C.teal)
  }
  ellipse(cx + 0.5, 87.5, 2, 2, C.gold)
  rect(x0 - 1, 92, x1 - x0 + 3, 2, C.gold)
  rect(x0 - 1, 92, x1 - x0 + 3, 1, C.goldLight)
  rect(x0, 94, x1 - x0 + 1, 5, C.tealLight)
  rect(x0, 98, x1 - x0 + 1, 1, C.teal)
  rect(x0, 99, x1 - x0 + 1, 35, C.teal)
  rect(x0, 99, 1, 35, C.tealLight)
  rect(x1, 99, 1, 35, C.tealDark)
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 3; k++) {
      const dx = x0 + 2 + k * 11
      const dy = 101 + r * 11
      rect(dx, dy, 10, 9, C.tealDark)
      rect(dx + 1, dy + 1, 8, 7, k === 1 && r === 1 ? shade(C.teal, 1.12) : C.teal)
      rect(dx + 1, dy + 1, 8, 1, C.tealLight)
      rect(dx + 4, dy + 4, 2, 2, C.gold)
      put(dx + 4, dy + 4, C.goldLight)
    }
  }
  rect(x0 - 1, 133, x1 - x0 + 3, 2, C.goldDark)
  rect(x0 + 1, 135, 3, 2, C.goldDark)
  rect(x1 - 3, 135, 3, 2, C.goldDark)
  rect(x0 - 1, 92, 1, 43, C.ink)
  rect(x1 + 1, 92, 1, 43, C.ink)
}

function paintChest(cx: number) {
  // Monedas sueltas
  for (const [dx, dy] of [
    [-28, 131],
    [-25, 134],
    [24, 132],
    [27, 129],
    [29, 134],
  ]) {
    ellipse(cx + dx + 0.5, dy + 0.5, 1.8, 1.1, C.gold)
    put(cx + dx, dy, C.goldLight)
  }
  for (let k = 0; k < 4; k++) {
    rect(cx - 30, 129 - k * 2, 5, 2, k % 2 ? C.goldDark : C.gold)
    put(cx - 29, 129 - k * 2, C.goldLight)
  }
  const x0 = cx - 20
  const x1 = cx + 20
  // Tapa curva
  for (let y = 99; y < 113; y++) {
    const inset = y < 101 ? 3 - (y - 99) : y < 103 ? 1 : 0
    const t = (y - 99) / 14
    const c = (y - 99) % 4 === 3 ? C.woodDark : shade(C.woodLight, 1.1 - t * 0.3)
    rect(x0 + inset, y, x1 - x0 + 1 - inset * 2, 1, c)
  }
  rect(x0 + 3, 98, x1 - x0 - 5, 1, C.ink)
  // Cuerpo
  for (let y = 113; y < 136; y++) {
    for (let x = x0; x <= x1; x++) {
      const seam = (x - x0) % 8 === 0
      put(x, y, seam ? C.woodDark : shade(C.wood, 0.92 + 0.12 * hash(x >> 3, y >> 2, 71)))
    }
  }
  rect(x0, 112, x1 - x0 + 1, 2, C.gold)
  rect(x0, 112, x1 - x0 + 1, 1, C.goldLight)
  rect(x0, 134, x1 - x0 + 1, 2, C.goldDark)
  for (const sx of [x0 + 4, x1 - 6]) {
    for (let y = 99; y < 136; y++) {
      put(sx, y, C.goldLight)
      put(sx + 1, y, C.gold)
      put(sx + 2, y, C.goldDark)
    }
    for (let y = 102; y < 134; y += 5) put(sx + 1, y, C.goldLight)
  }
  rect(x0 - 1, 99, 1, 37, C.ink)
  rect(x1 + 1, 99, 1, 37, C.ink)
  rect(x0, 136, x1 - x0 + 1, 1, C.ink)
  // Candado dorado
  rect(cx - 3, 110, 7, 6, C.goldDark)
  rect(cx - 2, 110, 5, 5, C.gold)
  for (let y = 0; y < 6; y++) {
    const w = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 5) / 5.5) ** 2)) * 4)
    put(cx - w, 113 + y, C.iron)
    put(cx + 1 + w, 113 + y, C.iron)
  }
  rect(cx - 3, 113, 1, 1, C.ironLight)
  for (let y = 118; y < 131; y++) {
    const round = y > 127 ? y - 127 : 0
    rect(cx - 6 + round, y, 14 - round * 2, 1, y === 118 ? C.goldLight : y > 128 ? C.goldDark : C.gold)
    put(cx - 6 + round, y, C.goldDark)
    put(cx + 7 - round, y, C.goldDark)
  }
  rect(cx - 5, 119, 1, 8, C.goldLight)
  put(cx - 4, 119, C.cream, true)
  ellipse(cx + 1, 123, 1.5, 1.5, C.ink)
  rect(cx, 124, 2, 3, C.ink)
}

function globe(x: number, y: number) {
  ellipse(x + 0.5, y + 22, 9, 3, C.woodDeep)
  ellipse(x + 0.5, y + 21, 8, 2.4, C.woodDark)
  rect(x - 1, y + 10, 3, 11, C.wood)
  put(x - 1, y + 12, C.woodLight)
  for (let j = -10; j <= 10; j++) {
    for (let i = -10; i <= 10; i++) {
      const d = Math.hypot(i + 0.5, j + 0.5)
      if (d > 9.5) continue
      const land = Math.sin(i * 0.55 + 1) + Math.cos(j * 0.7 - i * 0.2) > 1 || (i > 2 && j > 1 && j < 6)
      let c = land ? C.land : C.sea
      const light = (-(i + 0.5) - (j + 0.5)) / 13
      c = shade(c, 0.88 + light * 0.35)
      if (d > 8.6) c = shade(c, 0.66)
      put(x + i, y + j, c)
    }
  }
  put(x - 4, y - 4, C.cream)
  put(x - 3, y - 5, C.cream)
  for (let a = -1.5; a <= 1.5; a += 0.05) put(x + Math.cos(a) * 11.5, y + Math.sin(a) * 11.5, C.gold)
  for (let a = 0; a < Math.PI * 2; a += 0.04) {
    const px = x + Math.cos(a) * 13
    const py = y + 1 + Math.sin(a) * 3.2
    if (Math.sin(a) > 0 || Math.abs(Math.cos(a)) > 0.72) put(px, py, Math.sin(a) > 0 ? C.woodLight : C.wood)
  }
}

function barrel(x: number, y: number, scrolls: boolean) {
  for (let j = -12; j <= 6; j++) {
    const bulge = Math.round(8 + 1.6 * Math.cos(((j + 3) / 10) * 1.4))
    for (let i = -bulge; i <= bulge; i++) {
      const stave = (i + 20) % 4 === 0
      let c = stave ? C.woodDark : shade(C.wood, 1.15 - Math.abs(i) / bulge / 2.4 + (i < 0 ? 0.06 : -0.06))
      if (j === -8 || j === -7 || j === 2 || j === 3) c = j % 2 ? C.ironLight : C.iron
      put(x + i, y + j, c)
    }
  }
  ellipse(x + 0.5, y - 12, 8.4, 3, C.woodLight)
  ellipse(x + 0.5, y - 12, 7, 2.2, C.woodDeep)
  if (scrolls) {
    const tubes: [number, number, RGB][] = [
      [-4, -26, C.parchment],
      [0, -30, C.cream],
      [4, -24, C.parchment],
      [-1, -22, C.cream],
    ]
    for (const [dx, tip, c] of tubes) {
      const lean = dx * 0.25
      for (let k = 0; k < y - 12 - (y + tip) + 1; k++) {
        const px = x + dx + lean * (k / 14)
        const py = y + tip + k
        put(px - 1, py, c)
        put(px, py, c)
        put(px + 1, py, shade(c, 0.78))
      }
      ellipse(x + dx + 0.5, y + tip, 1.6, 1, C.parchmentDark)
      rect(x + dx - 1 + Math.round(lean / 2), y + tip + 5, 3, 1, C.red)
    }
  }
  darken(x - 9, y + 7, 19, 2, 0.6)
}

function crate(x: number, y: number, w: number, h: number) {
  rect(x, y, w, 6, C.woodLight)
  for (let i = x + 4; i < x + w; i += 5) rect(i, y, 1, 6, C.wood)
  rect(x, y + 6, w, h, C.wood)
  rect(x, y + 6, w, 1, C.woodDark)
  line(x + 2, y + 8, x + w - 3, y + 5 + h, C.woodLight)
  line(x + 2, y + 5 + h, x + w - 3, y + 8, C.woodLight)
  rect(x, y + 6, 2, h, C.woodDark)
  rect(x + w - 2, y + 6, 2, h, C.woodDark)
  rect(x, y + 5 + h, w, 1, C.woodDeep)
  rect(x - 1, y, 1, h + 6, C.ink)
  rect(x + w, y, 1, h + 6, C.ink)
  rect(x, y - 1, w, 1, C.ink)
}

function tinaja(x: number, y: number, r: number) {
  ellipse(x + 0.5, y + r * 0.85, r + 1, 2.5, shade(C.floor, 0.5))
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      const d = (i + 0.5) ** 2 / (r * r) + (j + 0.5) ** 2 / (r * r * 1.1)
      if (d > 1) continue
      const light = (-(i + 0.5) * 0.7 - (j + 0.5) * 0.5) / r
      put(x + i, y + j, shade(C.clay, 0.92 + light * 0.32))
    }
  }
  rect(x - r, y - 2, r * 2, 1, C.clayDark)
  rect(x - r + 1, y + 1, r * 2 - 2, 1, C.clayLight)
  rect(x - 3, y - r - 3, 7, 4, C.clay)
  ellipse(x + 0.5, y - r - 3, 4.6, 1.8, C.clayLight)
  ellipse(x + 0.5, y - r - 3, 3, 1, C.clayDark)
  put(x - r + 3, y - r + 3, C.cream)
}

function smallChest(x: number, y: number) {
  rect(x, y, 22, 5, C.woodLight)
  rect(x, y + 5, 22, 11, C.wood)
  rect(x, y + 5, 22, 1, C.goldDark)
  rect(x, y + 4, 22, 1, C.gold)
  rect(x + 3, y, 2, 16, C.goldDark)
  rect(x + 17, y, 2, 16, C.goldDark)
  rect(x + 9, y + 6, 4, 4, C.gold)
  put(x + 10, y + 8, C.ink)
  rect(x - 1, y - 1, 24, 1, C.ink)
  rect(x - 1, y, 1, 16, C.ink)
  rect(x + 22, y, 1, 16, C.ink)
  rect(x, y + 16, 22, 1, C.ink)
  darken(x, y + 17, 23, 2, 0.6)
}

function bookStack(x: number, y: number) {
  const books: [number, RGB][] = [
    [16, C.indigo],
    [14, C.red],
    [15, C.tealDark],
    [12, C.goldDark],
  ]
  darken(x - 1, y + 1, 18, 2, 0.6)
  books.forEach(([w, c], i) => {
    const by = y - i * 3
    const bx = x + (i % 2)
    rect(bx, by - 3, w, 3, c)
    rect(bx, by - 3, w, 1, mix(c, C.cream, 0.35))
    rect(bx + w - 1, by - 2, 1, 2, C.cream)
  })
}

function cobweb(x: number, y: number, dir: number) {
  for (let k = 0; k < 4; k++) {
    const ang = (k / 3) * (Math.PI / 2)
    for (let s = 0; s < 14; s++) {
      const px = x + dir * Math.cos(ang) * s
      const py = y + Math.sin(ang) * s
      blend(px, py, C.web, 0.35)
    }
  }
  for (const ring of [5, 9, 13]) {
    for (let a = 0; a <= Math.PI / 2; a += 0.08) {
      blend(x + dir * Math.cos(a) * ring, y + Math.sin(a) * ring * 0.9, C.web, 0.24)
    }
  }
}

function rug(x0: number, y0: number, x1: number, y1: number, field: RGB, border: RGB, trim: RGB, medallion: boolean) {
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  for (let y = y0; y <= y1; y++) {
    if (y % 2 === 0) {
      put(x0 - 2, y, C.cream)
      put(x1 + 2, y, C.cream)
    }
    put(x0 - 1, y, C.parchmentDark)
    put(x1 + 1, y, C.parchmentDark)
    for (let x = x0; x <= x1; x++) {
      const edge = Math.min(x - x0, x1 - x, y - y0, y1 - y)
      let c: RGB
      if (edge === 0) c = shade(border, 0.6)
      else if (edge <= 2) c = trim
      else if (edge === 3) c = shade(border, 0.6)
      else if (edge <= 7) c = (x + y) % 4 === 0 ? trim : border
      else if (edge === 8) c = trim
      else {
        const dx = Math.abs(x - cx)
        const dy = Math.abs(y - cy)
        const lattice = (Math.floor(dx) + Math.floor(dy)) % 8 === 0
        c = lattice ? shade(field, 0.7) : field
        if (medallion) {
          const m = dx / ((x1 - x0) / 4.6) + dy / ((y1 - y0) / 3.2)
          if (m < 1) c = m > 0.86 ? trim : m < 0.3 ? trim : m < 0.42 ? field : border
        }
      }
      if (hash(x, y, 81) < 0.04) c = shade(c, 0.88)
      put(x, y, c)
    }
  }
}

function paintFrontWall() {
  for (let y = FRONT; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (x >= STAIR_X - 26 && x <= STAIR_X + 26) continue
      const v = y - FRONT
      let c: RGB
      if (v === 0) c = C.ink
      else if (v < 3) c = C.stoneLight
      else if (v === 3) c = C.stoneDark
      else c = shade(masonry(x, v - 4, C.stone, 24, 12, 91), 0.82 - v * 0.006)
      put(x, y, c)
    }
  }
}

function paintStairs() {
  const x0 = STAIR_X - 22
  const x1 = STAIR_X + 22
  rect(x0 - 4, 244, x1 - x0 + 9, 8, shade(C.stoneLight, 0.92))
  rect(x0 - 4, 244, x1 - x0 + 9, 1, C.stoneLight)
  rect(x0 - 4, 251, x1 - x0 + 9, 1, C.stoneDark)
  for (let y = 252; y < H; y++) {
    for (let x = x0 - 4; x <= x1 + 4; x++) {
      if (x < x0 || x > x1) {
        put(x, y, shade(masonry(y, x - x0, C.stone, 10, 4, 92), x < x0 ? 0.74 : 0.58))
        continue
      }
      const k = Math.floor((y - 252) / 8)
      const within = (y - 252) % 8
      let c = shade(C.stoneLight, 0.82 + k * 0.05)
      if (within === 0) c = shade(C.stoneLight, 1.06 + k * 0.04)
      if (within >= 6) c = shade(C.stoneDark, 0.8 + k * 0.05)
      if (hash(x, y, 93) < 0.05) c = shade(c, 0.9)
      put(x, y, c)
    }
  }
  lights.push({ x: STAIR_X, y: H + 4, r: 78, s: 0.82 })
}

function applyLight() {
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const step = 0.08
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3
      if (emissive[y * W + x]) continue
      const ex = (x - W / 2) / (W / 2)
      let l = 0.46 * (1 - 0.3 * ex * ex) * (y < 40 ? 0.72 + 0.007 * y : 1)
      for (const light of lights) {
        const d = Math.hypot(x - light.x, (y - light.y) * 1.15)
        if (d < light.r) l += light.s * (1 - d / light.r) ** 2
      }
      l = Math.min(1.32, l)
      l = Math.round((l + ((bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16 - 0.5) * step) / step) * step
      const warm = Math.max(0, l - 0.85)
      pixels[i] = pixels[i] * l * 1.04 + warm * 60
      pixels[i + 1] = pixels[i + 1] * l * 0.96 + warm * 28
      pixels[i + 2] = pixels[i + 2] * l * 0.84
    }
  }
}

function paintVault() {
  pixels = new Uint8ClampedArray(W * H * 3)
  emissive = new Uint8Array(W * H)
  lights = []
  rect(0, 0, W, H, C.void)

  paintCeiling()
  paintBackWall()
  paintSideWalls()
  paintFloor()
  cobweb(WALL_L + 1, Math.ceil(vaultTop(WALL_L + 1)), 1)
  cobweb(W - WALL_L - 2, Math.ceil(vaultTop(W - WALL_L - 2)), -1)

  paintMapAlcove(STATIONS.agenda)
  paintJarAlcove(STATIONS.botica)
  paintVaultAlcove(STATIONS.chest)
  paintPilaster(185)
  paintPilaster(265)
  paintTorch(185, 50)
  paintTorch(265, 50)
  bookshelf(70, 106)
  bookshelf(344, 380)

  // Antorchas de los muros laterales
  paintTorch(36, 132)
  paintTorch(W - 36, 132)

  // Alfombras del piso caminable
  rug(150, 174, 300, 224, C.red, C.indigo, C.gold, true)
  rug(212, 228, 238, 243, C.redDark, C.red, C.gold, false)
  rug(STATIONS.agenda - 24, 155, STATIONS.agenda + 24, 167, C.redDark, C.red, C.gold, false)
  rug(STATIONS.botica - 24, 155, STATIONS.botica + 24, 167, C.tealDark, C.teal, C.cream, false)
  rug(STATIONS.chest - 24, 155, STATIONS.chest + 24, 167, C.goldDark, C.indigo, C.gold, false)

  for (const cx of Object.values(STATIONS)) desk(cx)
  paintAgenda(STATIONS.agenda)
  paintBotica(STATIONS.botica)
  paintChest(STATIONS.chest)

  // Objetos fuera del piso caminable
  globe(64, 150)
  barrel(54, 206, true)
  crate(30, 228, 30, 12)
  bookStack(64, 246)
  tinaja(384, 152, 9)
  tinaja(398, 176, 8)
  smallChest(380, 200)
  barrel(408, 230, false)
  candle(372, 246, 6)
  candle(380, 248, 9)
  candle(78, 248, 7)

  paintFrontWall()
  paintStairs()
  applyLight()
}

export function vaultTexture(): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const context = canvas.getContext("2d")
  if (!context) return canvas
  context.imageSmoothingEnabled = false
  paintVault()
  const image = context.createImageData(W * SCALE, H * SCALE)
  const out = image.data
  for (let y = 0; y < H * SCALE; y++) {
    const row = ((y / SCALE) | 0) * W
    for (let x = 0; x < W * SCALE; x++) {
      const src = (row + ((x / SCALE) | 0)) * 3
      const dst = (y * W * SCALE + x) * 4
      out[dst] = pixels[src]
      out[dst + 1] = pixels[src + 1]
      out[dst + 2] = pixels[src + 2]
      out[dst + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  return canvas
}
