import type React from "react";
import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { Archivo } from "next/font/google";
import { LanguageProvider } from "@/lib/language-context";
import { ThemeProvider } from "@/components/theme-provider"; 
import "./globals.css";

const SITE_URL = "https://stevenpatino.dev";
const SITE_TITLE = "Steven Patiño — Ingeniero de sistemas y desarrollador full stack";
const SITE_DESCRIPTION =
  "Desde Cartagena, Colombia, desarrollo aplicaciones móviles, sitios web y backends. Explora mis proyectos y ocho años de experiencia en Latinoamérica.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    "Steven Patiño",
    "Desarrollador full stack",
    "Ingeniero de sistemas",
    "Flutter",
    "React",
    "Next.js",
    "Node.js",
    "DevOps",
    "Desarrollo móvil",
    "Desarrollo web en Colombia",
    "Cartagena",
  ],
  authors: [{ name: "Steven Patiño Urquijo", url: SITE_URL }],
  creator: "Steven Patiño Urquijo",
  publisher: "Steven Patiño Urquijo",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "es_CO",
    alternateLocale: "en_US",
    url: SITE_URL,
    siteName: "Portafolio de Steven Patiño Urquijo",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  category: "technology",
};

// One family, used actively: Archivo's width axis (62–125) carries the display voice.
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f2e6" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1b27" },
  ],
};

export default function RootLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${archivo.variable} ${GeistMono.variable} antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Steven Patiño Urquijo",
              jobTitle: "Ingeniero de sistemas y desarrollador full stack",
              description: SITE_DESCRIPTION,
              url: SITE_URL,
              sameAs: [
                "https://www.linkedin.com/in/steven-p-0ab502126/",
                "https://github.com/steven230500",
              ],
              address: {
                "@type": "PostalAddress",
                addressLocality: "Cartagena",
                addressCountry: "Colombia",
              },
              email: "steven230500@outlook.com",
              telephone: "+57 3022908439",
              nationality: { "@type": "Country", name: "Colombia" },
              alumniOf: {
                "@type": "EducationalOrganization",
                name: "Universidad Nacional Abierta y a Distancia UNAD",
              },
              knowsAbout: [
                "Flutter",
                "React",
                "Next.js",
                "Node.js",
                "JavaScript",
                "TypeScript",
                "React Native",
                "AWS",
                "Firebase",
                "Desarrollo móvil",
                "Desarrollo web",
                "Desarrollo full stack",
                "Docker",
                "CI/CD",
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
