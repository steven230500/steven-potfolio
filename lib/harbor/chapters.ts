import type { District } from "./plaza"

export const CHAPTERS = ["work", "experience", "stack", "about", "contact"] as const
export type ChapterId = (typeof CHAPTERS)[number]

export const chapterDistrict: Record<ChapterId, District> = {
  work: "pegasos",
  experience: "sanfelipe",
  stack: "vault",
  about: "getsemani",
  contact: "pegasos",
}
