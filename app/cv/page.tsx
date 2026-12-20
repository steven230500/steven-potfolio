import type { Metadata } from "next"
import { Resume } from "./resume"

const title = "CV · Steven Patiño Urquijo"
const description = "Experiencia profesional y siete proyectos de Steven Patiño Urquijo en desarrollo móvil, web e infraestructura."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/cv" },
  openGraph: {
    title, description, url: "/cv", type: "website", locale: "es_CO",
    siteName: "Portafolio de Steven Patiño Urquijo",
  },
  twitter: { card: "summary_large_image", title, description },
}

export default function ResumePage() {
  return <Resume />
}
