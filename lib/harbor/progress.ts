import { projects } from "@/lib/content"
import { CHAPTERS } from "./chapters"
import { districts, type District } from "./plaza"

export const saveKey = "cartagena.walk.v1"

export const buildings = ["agency", "residence", "projection"] as const
export type Building = typeof buildings[number]

const fortMissions = ["cartography", "calendar", "clinic", "privacy"] as const
export type FortMission = typeof fortMissions[number]

export type WeatherMode = "clear" | "sunset" | "rain"

function readSave(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null")
  } catch {
    return null
  }
}

export function restore() {
  const data = readSave(saveKey)
  const hasGame = data && typeof data === "object" && !Array.isArray(data)
  const saved = hasGame ? data : {}
  // An explicit empty list records a reset and supersedes the legacy seals.
  const source = Object.hasOwn(saved, "chapters") ? saved.chapters : readSave("bay.seals.v1")
  const chapters = CHAPTERS.filter(id => Array.isArray(source) && source.includes(id))
  const routes = Object.hasOwn(saved, "tactics") ? saved.tactics : readSave("bay.tactics.v1")
  const tactics = projects.map(p => p.domain).filter(id => Array.isArray(routes) && routes.includes(id))
  if (!hasGame && !chapters.length && !tactics.length) return null

  const weather: WeatherMode = saved.weather === "rain" || (saved.weather === "sunset" && saved.night !== true)
    ? saved.weather : "clear"
  return {
    hasGame: Boolean(hasGame),
    discoveries: buildings.filter(id => Array.isArray(saved.discoveries) && saved.discoveries.includes(id)),
    weather,
    chapters,
    tactics,
    legends: (Object.keys(districts) as District[]).filter(id => Array.isArray(saved.legends) && saved.legends.includes(id)),
    beacon: saved.beacon === true,
    district: typeof saved?.district === "string" && Object.hasOwn(districts, saved.district) ? saved.district as District : "pegasos" as const,
    seals: fortMissions.filter(name => Array.isArray(saved?.seals) && saved.seals.includes(name)),
    met: saved?.met === true, boarded: saved?.boarded === true, repaired: saved?.repaired === true,
    night: saved?.night === true,
    still: saved?.still === true,
    projected: saved?.projected === true,
  }
}
