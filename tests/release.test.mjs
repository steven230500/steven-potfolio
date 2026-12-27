import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const output = ".next/server/app"
const sitemap = readFileSync("public/sitemap.xml", "utf8")

for (const [route, markers] of Object.entries({
  index: ['id="hero-title"', 'href="/puerto"', 'href="/cv"', 'href="/cv?modo=resumen"', 'id="contact"'],
  puerto: ["data-district", "/puerto/opengraph-image"],
  cv: ['id="projects"', 'href="/cv?modo=resumen"', "Steven Patiño Urquijo"],
})) {
  test(`Página estática y SEO de ${route}`, () => {
    const html = readFileSync(`${output}/${route}.html`, "utf8")
    const url = "https://stevenpatino.dev" + (route === "index" ? "" : "/" + route)
    for (const marker of markers) assert.ok(html.includes(marker), marker)
    assert.ok(html.includes(`rel="canonical" href="${url}"`), url)
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), url)
  })
}

test("Accesos profesionales y descargas de CV", () => {
  const html = readFileSync(`${output}/index.html`, "utf8")
  const hero = html.slice(0, html.indexOf('id="work"'))
  for (const section of ["work", "experience", "contact"]) {
    assert.ok(hero.includes(`href="#${section}"`), section)
  }
  assert.ok(hero.includes('href="/steven-patino-es.pdf"'))
  for (const lang of ["es", "en"]) {
    const pdf = readFileSync(`public/steven-patino-${lang}.pdf`, "latin1")
    assert.ok(pdf.startsWith("%PDF-") && pdf.trimEnd().endsWith("%%EOF"))
    assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length, 2)
  }
})

test("Filtro de proyectos disponible antes de hidratar la portada", () => {
  const html = readFileSync(`${output}/index.html`, "utf8")
  const options = html.match(/<select[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? ""
  for (const tech of ["Flutter", "Go", "Next.js"]) assert.ok(options.includes(`value="${tech}"`), tech)
})

test("Imagen social de Cartagena de 1200 × 630", () => {
  const png = readFileSync(`${output}/puerto/opengraph-image.body`)
  assert.equal(png.toString("ascii", 1, 4), "PNG")
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
})

test("Fondos del recorrido", () => {
  for (const name of ["agency", "bay", "party", "pegasos", "getsemani", "sanfelipe"]) {
    const image = readFileSync(`public/${name}.webp`)
    assert.equal(image.toString("ascii", 8, 12), "WEBP", name)
    assert.equal(image.readUInt32LE(4) + 8, image.length, name)
  }
})

test("Cada proyecto presenta su captura, dominio y detalles accesibles", () => {
  const html = readFileSync(`${output}/index.html`, "utf8")
  const work = html.slice(html.indexOf('id="work"'), html.indexOf('id="experience"'))
  const rows = work.match(/<article\b[\s\S]*?<\/article>/g) ?? []
  assert.equal(rows.length, 7)
  for (const row of rows) {
    assert.match(row, /<img\b[^>]*screenshot/)
    assert.match(row, /<a href="https:\/\//)
    const panel = row.match(/aria-controls="([^"]+)"/)?.[1]
    assert.ok(panel && work.includes(`id="${panel}"`))
  }
})

test("Perfil, trayectoria y acceso a la versión completa", () => {
  const html = readFileSync(`${output}/index.html`, "utf8")
  const profile = html.slice(html.indexOf('id="about"'), html.indexOf('id="contact"'))
  assert.ok(profile.includes('id="stack"'))
  assert.ok(profile.includes('href="/cv"'))
  assert.ok(html.includes('aria-controls="experience-jobs"'))
  assert.ok(html.includes('id="experience-jobs"'))
  assert.ok(html.includes('TulBox'))
  assert.ok(!html.includes("form.casavidactg.com"))
  assert.ok(!html.includes('/puerto?mapa=1'))
})
