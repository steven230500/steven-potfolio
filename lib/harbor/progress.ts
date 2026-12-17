import { districts, type District } from "./plaza"

export const saveKey = "cartagena.walk.v1"

const fortMissions = ["cartography", "calendar", "clinic", "privacy"] as const
export type FortMission = typeof fortMissions[number]

export function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) ?? "null")
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return null
    return {
      district: typeof saved?.district === "string" && Object.hasOwn(districts, saved.district) ? saved.district as District : "pegasos" as const,
      seals: fortMissions.filter(name => Array.isArray(saved?.seals) && saved.seals.includes(name)),
      met: saved?.met === true, boarded: saved?.boarded === true, repaired: saved?.repaired === true,
      night: saved?.night === true,
      still: saved?.still === true,
      projected: saved?.projected === true,
    }
  } catch {
    return null
  }
}
