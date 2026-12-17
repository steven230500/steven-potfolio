import type { Metadata } from "next"
import { Harbor } from "@/components/harbor/harbor"

const title = "El puerto de Cartagena · Steven Patiño"
const description =
  "Recorre Los Pegasos, Getsemaní y el Castillo de San Felipe en Cartagena. Descubre siete proyectos de Steven Patiño con misiones interactivas."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/puerto" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Portafolio de Steven Patiño Urquijo",
    url: "/puerto",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
}

export default function PortPage() {
  return <Harbor />
}
