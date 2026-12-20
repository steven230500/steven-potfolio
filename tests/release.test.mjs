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
