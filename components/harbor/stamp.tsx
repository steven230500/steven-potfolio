import type { JSX } from "react"

export type StampPlace =
  | "agency"
  | "residence"
  | "projection"
  | "cartography"
  | "calendar"
  | "clinic"
  | "privacy"

function StampFrame() {
  return (
    <>
      <path
        fill="#05131f"
        d="M31 2h1v2h-1zM31 5h1v2h-1zM31 8h1v2h-1zM31 11h1v2h-1zM31 14h1v2h-1zM31 17h1v2h-1zM31 20h1v2h-1zM31 23h1v2h-1zM31 26h1v2h-1zM31 29h1v2h-1zM2 31h2v1H2zM5 31h2v1H5zM8 31h2v1H8zM11 31h2v1h-2zM14 31h2v1h-2zM17 31h2v1h-2zM20 31h2v1h-2zM23 31h2v1h-2zM26 31h2v1h-2zM29 31h2v1h-2z"
      />
      <path
        fill="#fff4dc"
        d="M1 1h29v29H1zM1 0h2v1H1zM4 0h2v1H4zM7 0h2v1H7zM10 0h2v1h-2zM13 0h2v1h-2zM16 0h2v1h-2zM19 0h2v1h-2zM22 0h2v1h-2zM25 0h2v1h-2zM28 0h2v1h-2zM0 1h1v2H0zM0 4h1v2H0zM0 7h1v2H0zM0 10h1v2H0zM0 13h1v2H0zM0 16h1v2H0zM0 19h1v2H0zM0 22h1v2H0zM0 25h1v2H0zM0 28h1v2H0z"
      />
      <path
        fill="#ebd4a7"
        d="M30 1h1v2h-1zM30 4h1v2h-1zM30 7h1v2h-1zM30 10h1v2h-1zM30 13h1v2h-1zM30 16h1v2h-1zM30 19h1v2h-1zM30 22h1v2h-1zM30 25h1v2h-1zM30 28h1v2h-1zM1 30h2v1H1zM4 30h2v1H4zM7 30h2v1H7zM10 30h2v1h-2zM13 30h2v1h-2zM16 30h2v1h-2zM19 30h2v1h-2zM22 30h2v1h-2zM25 30h2v1h-2zM28 30h2v1h-2z"
      />
      <path fill="#f2dfba" d="M29 2h1v28H2v-1h27z" />
      <path fill="#c29b5e" d="M2 2h27v27H2z" />
      <path fill="#94703c" d="M2 2h1v1H2zM28 2h1v1h-1zM2 28h1v1H2zM28 28h1v1h-1z" />
    </>
  )
}

function AgencyArt() {
  return (
    <g>
      <path fill="#2c8db8" d="M3 3h25v4H3z" />
      <path fill="#4cb2cf" d="M3 7h25v4H3z" />
      <path fill="#80d3de" d="M3 11h25v4H3z" />
      <path fill="#c2ece6" d="M3 15h25v4H3z" />

      <path fill="#faeeb6" d="M22 5h3v5h-3zM21 6h5v3h-5z" />
      <path fill="#ffcf5c" d="M22 6h3v3h-3z" />
      <path fill="#fff7cc" d="M22 6h1v1h-1zM23 7h1v1h-1z" />

      <path fill="#fff8e8" d="M5 6h3v1H5zM4 7h6v1H4zM24 11h3v1h-3z" />
      <path fill="#d7ebe8" d="M5 8h5v1H5zM23 12h3v1h-3z" />
      <path
        fill="#163e54"
        d="M7 10h1v1H7zM9 10h1v1H9zM8 11h1v1H8zM18 6h1v1h-1zM20 6h1v1h-1zM19 7h1v1h-1z"
      />

      <path fill="#2a8a79" d="M3 17h5v1H3z" />
      <path fill="#1a6961" d="M3 18h6v1H3z" />
      <path fill="#734427" d="M5 16h1v1H5z" />
      <path fill="#3da35d" d="M4 15h1v1H4zM5 14h1v1H5zM6 15h1v1H6z" />
      <path fill="#3ea195" d="M24 18h4v1h-4z" />

      <path fill="#30b5ad" d="M3 19h25v2H3z" />
      <path fill="#1a8f8e" d="M3 21h25v2H3z" />
      <path fill="#116a75" d="M3 23h25v2H3z" />
      <path fill="#0b485b" d="M3 25h25v3H3z" />

      <path fill="#ffda90" d="M22 20h3v1h-3z" />
      <path fill="#d9be7a" d="M23 22h2v1h-2z" />
      <path fill="#78dbd0" d="M4 21h3v1H4zM20 21h2v1h-2z" />
      <path fill="#3ba3a1" d="M6 23h4v1H6zM16 23h4v1h-4zM24 23h3v1h-3z" />
      <path fill="#1c7682" d="M4 25h4v1H4zM12 25h5v1h-5zM21 25h4v1h-4zM8 26h3v1H8zM18 26h3v1h-3z" />
      <path fill="#0d525e" d="M10 22h10v1H10z" />

      <path fill="#5c2f1b" d="M14 6h1v12h-1zM14 17h9v1h-9z" />
      <path fill="#8c4e2d" d="M14 9h1v2h-1zM14 14h1v2h-1z" />
      <path fill="#e05532" d="M15 6h3v1h-3zM18 7h1v1h-1z" />
      <path fill="#b5381b" d="M15 7h2v1h-2z" />

      <path
        fill="#fff8e8"
        d="M15 8h1v1h-1zM15 9h2v1h-2zM15 10h3v1h-3zM15 11h4v1h-4zM15 12h5v1h-5zM15 13h6v1h-6zM15 14h7v1h-7zM15 15h8v2h-8z"
      />
      <path
        fill="#ffffff"
        d="M16 9h1v1h-1zM17 10h1v1h-1zM18 11h1v1h-1zM19 12h1v1h-1zM20 13h1v1h-1zM21 14h1v1h-1zM22 15h1v2h-1z"
      />
      <path fill="#e6cfa8" d="M15 12h1v5h-1zM16 16h5v1h-5z" />
      <path fill="#d95830" d="M16 13h4v1h-4z" />
      <path fill="#f2b644" d="M16 14h5v1h-5z" />

      <path
        fill="#ffefc7"
        d="M13 9h1v1h-1zM12 10h2v1h-2zM11 11h3v2h-3zM10 13h4v1h-4zM9 14h5v2h-5zM8 16h6v1H8zM8 17h5v1H8z"
      />
      <path fill="#fffaf0" d="M12 10h1v1h-1zM11 11h1v2h-1zM10 13h1v1h-1zM9 14h1v2h-1zM8 16h1v1H8z" />
      <path fill="#dec292" d="M13 12h1v5h-1zM11 17h2v1h-2z" />

      <path fill="#fff4dc" d="M9 18h13v1H9z" />
      <path fill="#103247" d="M8 19h15v1H8z" />
      <path fill="#ffda90" d="M7 18h2v1H7zM22 18h1v1h-1zM11 19h1v1h-1zM15 19h1v1h-1zM19 19h1v1h-1z" />
      <path fill="#bd4a26" d="M9 20h13v1H9z" />
      <path fill="#7d2b15" d="M9 20h2v1H9zM19 20h3v1h-3z" />
      <path fill="#e6fcf7" d="M7 21h3v1H7zM12 21h3v1h-3zM17 21h4v1h-4zM22 21h1v1h-1z" />
    </g>
  )
}

function ResidenceArt() {
  return (
    <g>
      <path fill="#4eaec9" d="M3 3h25v3H3z" />
      <path fill="#8ad4e0" d="M3 6h25v3H3z" />
      <path fill="#c6ebe7" d="M3 9h25v4H3z" />
      <path fill="#a5dce0" d="M3 13h25v13H3z" />
      <path fill="#fff9eb" d="M22 4h3v1h-3zM21 5h5v1h-5z" />

      <path fill="#c4a982" d="M3 26h25v2H3z" />
      <path fill="#dec9a4" d="M4 26h3v1H4zM11 26h4v1h-4zM18 26h3v1h-3zM7 27h4v1H7zM15 27h3v1h-3zM22 27h3v1h-3z" />
      <path fill="#997c5b" d="M8 26h2v1H8zM16 26h1v1h-1zM22 26h3v1h-3zM4 27h2v1H4zM12 27h2v1h-2zM19 27h2v1h-2zM26 27h2v1h-2z" />

      <path fill="#c7552a" d="M5 7h21v2H5zM4 9h23v1H4z" />
      <path fill="#96381c" d="M6 6h19v1H6z" />
      <path
        fill="#e8804a"
        d="M7 6h2v1H7zM11 6h2v1h-2zM15 6h2v1h-2zM19 6h2v1h-2zM23 6h1v1h-1zM6 7h1v2H6zM9 7h1v2H9zM12 7h1v2h-1zM15 7h1v2h-1zM18 7h1v2h-1zM21 7h1v2h-1zM24 7h1v2h-1zM5 9h1v1H5zM8 9h1v1H8zM11 9h1v1h-1zM14 9h1v1h-1zM17 9h1v1h-1zM20 9h1v1h-1zM23 9h1v1h-1zM26 9h1v1h-1z"
      />
      <path
        fill="#8f341b"
        d="M8 7h1v2H8zM11 7h1v2h-1zM14 7h1v2h-1zM17 7h1v2h-1zM20 7h1v2h-1zM23 7h1v2h-1zM4 9h1v1H4zM7 9h1v1H7zM10 9h1v1h-1zM13 9h1v1h-1zM16 9h1v1h-1zM19 9h1v1h-1zM22 9h1v1h-1zM25 9h1v1h-1z"
      />

      <path fill="#fff4dc" d="M5 10h21v1H5z" />
      <path fill="#dfd0b2" d="M24 10h2v1h-2z" />

      <path fill="#34b5ac" d="M5 11h21v13H5z" />
      <path fill="#5cd1c6" d="M5 11h2v13H5z" />
      <path fill="#1f8d8a" d="M24 11h2v13h-2z" />
      <path fill="#176e70" d="M5 11h21v1H5zM8 19h15v1H8z" />
      <path fill="#156569" d="M5 24h21v2H5z" />
      <path fill="#228a8a" d="M5 24h21v1H5z" />

      <path fill="#fff4dc" d="M9 12h4v1H9zM18 12h4v1h-4z" />
      <path fill="#6b341c" d="M9 13h1v3H9zM12 13h1v3h-1zM18 13h1v3h-1zM21 13h1v3h-1z" />
      <path fill="#0e2838" d="M10 13h2v3h-2zM19 13h2v3h-2z" />
      <path fill="#ffcf6b" d="M11 14h1v1h-1zM19 14h1v1h-1z" />

      <path fill="#a65a31" d="M8 16h15v1H8z" />
      <path fill="#134b52" d="M8 17h15v1H8z" />
      <path fill="#73391e" d="M8 17h1v1H8zM10 17h1v1h-1zM12 17h1v1h-1zM14 17h1v1h-1zM16 17h1v1h-1zM18 17h1v1h-1zM20 17h1v1h-1zM22 17h1v1h-1z" />
      <path fill="#522513" d="M7 18h17v1H7zM8 19h1v1H8zM15 19h1v1h-1zM22 19h1v1h-1z" />

      <path fill="#fff4dc" d="M14 19h3v1h-3zM13 20h1v6h-1zM17 20h1v6h-1z" />
      <path fill="#78381f" d="M14 20h3v6h-3z" />
      <path fill="#994d2c" d="M14 21h1v4h-1z" />
      <path fill="#4a1f0f" d="M15 20h1v6h-1z" />
      <path fill="#ffda90" d="M14 22h1v1h-1zM16 22h1v1h-1z" />

      <path fill="#fff4dc" d="M7 20h4v1H7zM7 23h4v1H7zM20 20h4v1h-4zM20 23h4v1h-4z" />
      <path fill="#145c61" d="M7 21h1v2H7zM10 21h1v2h-1zM20 21h1v2h-1zM23 21h1v2h-1z" />
      <path fill="#0e2838" d="M8 21h2v2H8zM21 21h2v2h-2z" />
      <path fill="#ffda90" d="M9 22h1v1H9zM21 22h1v1h-1z" />

      <path
        fill="#2b753f"
        d="M5 10h1v1H5zM7 10h1v1H7zM4 12h1v1H4zM8 12h1v1H8zM5 14h1v1H5zM4 16h1v1H4zM9 16h1v1H9zM14 16h1v1h-1zM25 17h1v1h-1zM24 19h1v1h-1zM25 22h1v1h-1zM24 24h1v1h-1z"
      />
      <path fill="#5db359" d="M6 12h1v1H6zM7 15h1v1H7zM6 17h1v1H6zM16 16h1v1h-1zM26 20h1v1h-1zM25 24h1v1h-1z" />
      <path fill="#9c2054" d="M6 13h1v1H6zM4 14h1v1H4zM7 16h1v1H7zM25 19h1v1h-1z" />
      <path
        fill="#d93878"
        d="M4 10h1v1H4zM6 10h1v1H6zM5 11h1v1H5zM7 11h1v1H7zM4 13h1v1H4zM7 14h1v1H7zM5 15h1v1H5zM8 16h1v1H8zM14 17h1v1h-1zM16 17h1v1h-1zM24 17h1v1h-1zM26 18h1v1h-1zM25 21h1v1h-1zM24 22h1v1h-1zM25 23h1v1h-1z"
      />
      <path
        fill="#f774a8"
        d="M4 11h1v1H4zM6 11h1v1H6zM5 12h1v1H5zM7 12h1v1H7zM5 13h1v1H5zM6 14h1v1H6zM8 15h1v1H8zM15 15h1v2h-1zM25 18h1v1h-1zM26 21h1v1h-1zM6 26h1v1H6zM24 27h1v1h-1z"
      />
    </g>
  )
}

function ProjectionArt() {
  return (
    <g>
      <path fill="#19375e" d="M3 3h25v4H3z" />
      <path fill="#2b5785" d="M3 7h25v4H3z" />
      <path fill="#5079a3" d="M3 11h25v4H3z" />
      <path fill="#9185a1" d="M3 15h25v4H3z" />
      <path fill="#d98d68" d="M3 19h25v3H3z" />
      <path fill="#f2be7e" d="M3 22h25v3H3z" />

      <path fill="#fff2bd" d="M6 5h1v1H6zM24 6h1v1h-1z" />
      <path fill="#bfd9ff" d="M9 8h1v1H9zM22 4h1v1h-1z" />

      <path fill="#c7542b" d="M4 13h1v2H4zM26 13h1v2h-1z" />
      <path fill="#8f341b" d="M4 15h1v1H4zM26 15h1v1h-1z" />

      <path fill="#ffda90" d="M15 4h1v3h-1zM14 5h3v1h-3z" />

      <path fill="#f2b830" d="M13 8h5v1h-5zM12 9h7v1h-7zM11 10h9v1h-9zM9 11h13v1H9zM5 13h21v12H5z" />
      <path
        fill="#ffd65c"
        d="M13 8h1v1h-1zM12 9h2v1h-2zM11 10h2v1h-2zM9 11h4v1H9zM6 14h2v4H6zM11 14h2v4h-2zM6 19h2v5H6zM11 19h2v5h-2z"
      />
      <path
        fill="#d6931e"
        d="M17 8h1v1h-1zM18 9h1v1h-1zM19 10h1v1h-1zM20 11h2v1h-2zM6 13h19v1H6zM9 14h1v10H9zM19 14h1v10h-1zM24 14h1v10h-1z"
      />

      <path fill="#1c395c" d="M15 8h1v1h-1zM14 9h3v2h-3z" />
      <path fill="#b56e28" d="M15 9h1v1h-1z" />
      <path fill="#ffda90" d="M15 10h1v1h-1z" />

      <path
        fill="#fff6df"
        d="M13 7h5v1h-5zM12 8h1v1h-1zM18 8h1v1h-1zM11 9h1v1h-1zM19 9h1v1h-1zM9 10h2v1H9zM20 10h2v1h-2zM6 11h3v1H6zM22 11h3v1h-3zM5 12h21v1H5zM5 18h21v1H5zM5 13h1v12H5zM10 13h1v12h-1zM20 13h1v12h-1zM25 13h1v12h-1z"
      />
      <path fill="#e3cfa8" d="M20 19h1v6h-1zM25 19h1v6h-1z" />

      <path fill="#fff6df" d="M14 14h3v1h-3zM13 15h1v2h-1zM17 15h1v2h-1zM14 17h3v1h-3zM7 17h2v1H7zM22 17h2v1h-2z" />
      <path fill="#16324d" d="M14 15h3v2h-3zM7 15h2v2H7zM22 15h2v2h-2z" />
      <path fill="#ffcf5c" d="M15 15h1v2h-1z" />
      <path fill="#ffda90" d="M8 16h1v1H8zM22 16h1v1h-1z" />

      <path fill="#fff6df" d="M14 19h3v1h-3zM13 20h1v5h-1zM17 20h1v5h-1zM7 20h2v1H7zM22 20h2v1h-2z" />
      <path fill="#6b3119" d="M14 20h3v5h-3zM7 21h2v4H7zM22 21h2v4h-2z" />
      <path fill="#8f4826" d="M14 21h1v4h-1z" />
      <path fill="#421b0d" d="M15 20h1v5h-1zM8 21h1v4H8zM23 21h1v4h-1z" />
      <path fill="#ffeb99" d="M12 20h1v1h-1zM18 20h1v1h-1z" />
      <path fill="#4a2515" d="M12 21h1v1h-1zM18 21h1v1h-1z" />

      <path fill="#ede0c4" d="M4 25h23v1H4z" />
      <path fill="#b89c76" d="M3 25h1v1H3zM27 25h1v1h-1z" />
      <path fill="#c7ad87" d="M3 26h25v1H3z" />
      <path fill="#967a58" d="M6 26h2v1H6zM12 26h2v1h-2zM18 26h2v1h-2zM24 26h2v1h-2z" />
      <path fill="#755f4e" d="M3 27h25v1H3z" />
      <path fill="#a88e70" d="M5 27h2v1H5zM11 27h3v1h-3zM15 27h2v1h-2zM18 27h2v1h-2zM23 27h2v1h-2z" />
    </g>
  )
}

// Castillo San Felipe de Barajas: batería escalonada sobre el cerro.
function CartographyArt() {
  return (
    <g>
      <path fill="#4cb2cf" d="M3 3h25v4H3z" />
      <path fill="#80d3de" d="M3 7h25v4H3z" />
      <path fill="#c2ece6" d="M3 11h25v4H3z" />
      <path fill="#fbe3ae" d="M3 15h25v8H3z" />
      <path fill="#fff8e8" d="M5 6h3v1H5zM4 7h6v1H4zM21 10h3v1h-3zM20 11h6v1h-6z" />

      <path fill="#fff4dc" d="M22 4h3v5h-3zM21 5h5v3h-5z" />
      <path fill="#163e54" d="M23 6h1v1h-1z" />
      <path fill="#d93838" d="M23 4h1v2h-1z" />
      <path fill="#3d6b7a" d="M23 7h1v2h-1zM21 6h2v1h-2zM24 6h2v1h-2z" />

      <path fill="#5c3a22" d="M15 4h1v5h-1z" />
      <path fill="#ffcf3f" d="M16 4h4v2h-4z" />
      <path fill="#2457a6" d="M16 6h4v1h-4z" />
      <path fill="#c8313e" d="M16 7h4v1h-4z" />

      <path fill="#c9a064" d="M11 10h9v5h-9z" />
      <path fill="#e2bf82" d="M11 10h2v5h-2z" />
      <path fill="#c9a064" d="M11 9h2v1h-2zM15 9h2v1h-2zM18 9h2v1h-2z" />
      <path fill="#94703c" d="M11 14h9v1h-9z" />
      <path fill="#3c2a1c" d="M13 11h1v2h-1zM17 11h1v2h-1z" />

      <path fill="#c9a064" d="M8 15h15v1H8zM7 16h17v2H7zM6 18h19v2H6z" />
      <path fill="#e2bf82" d="M8 15h3v1H8zM7 16h3v2H7zM6 18h3v2H6z" />
      <path fill="#a27c48" d="M22 15h1v1h-1zM22 16h2v2h-2zM22 18h3v2h-3z" />
      <path fill="#f4dca6" d="M8 15h15v1H8z" />
      <path fill="#3c2a1c" d="M11 17h1v2h-1zM15 17h1v2h-1zM19 17h1v2h-1z" />
      <path fill="#94703c" d="M13 16h2v1h-2zM17 19h3v1h-3zM9 19h2v1H9z" />

      <path fill="#e2bf82" d="M5 13h3v3H5zM23 13h3v3h-3z" />
      <path fill="#a27c48" d="M5 16h3v1H5zM23 16h3v1h-3zM7 13h1v3H7zM25 13h1v3h-1z" />
      <path fill="#c9a064" d="M5 12h3v1H5zM6 11h1v1H6zM23 12h3v1h-3zM24 11h1v1h-1z" />
      <path fill="#3c2a1c" d="M6 14h1v1H6zM24 14h1v1h-1z" />

      <path fill="#5db359" d="M3 22h3v1H3zM4 21h2v1H4zM25 21h2v1h-2zM24 22h4v1h-4z" />
      <path fill="#3da35d" d="M3 23h25v2H3z" />
      <path fill="#2b753f" d="M3 25h25v3H3z" />
      <path fill="#1c5a33" d="M5 26h2v1H5zM21 25h3v1h-3zM10 27h3v1h-3z" />

      <path fill="#a27c48" d="M5 20h21v2H5z" />
      <path fill="#c9a064" d="M5 20h21v1H5z" />
      <path fill="#ecd29a" d="M14 21h3v2h-3zM13 23h3v1h-3zM11 24h3v1h-3zM10 25h3v2h-3z" />
      <path fill="#3c2a1c" d="M14 20h3v1h-3z" />

      <path fill="#d93838" d="M11 26h1v1h-1zM14 24h1v1h-1zM16 22h1v1h-1zM19 24h1v1h-1zM21 26h1v1h-1zM23 24h1v1h-1z" />
    </g>
  )
}

// Agenda de argollas con una casa coral marcada en la página.
function CalendarArt() {
  return (
    <g>
      <path fill="#1a8f8e" d="M3 3h25v25H3z" />
      <path fill="#30b5ad" d="M3 3h25v2H3zM3 5h2v10H3z" />
      <path fill="#116a75" d="M3 26h25v2H3z" />

      <path fill="#0b485b" d="M7 7h20v20H7z" />
      <path fill="#fff4dc" d="M5 5h20v20H5z" />
      <path fill="#e6cfa8" d="M5 25h20v1H5zM25 6h1v20h-1z" />

      <path fill="#163e54" d="M5 5h20v5H5z" />
      <path fill="#2b5785" d="M5 5h20v1H5z" />
      <path fill="#fff4dc" d="M9 7h2v1H9zM12 7h5v1h-5zM18 7h3v1h-3z" />
      <path fill="#c29b5e" d="M8 3h2v4H8zM14 3h2v4h-2zM20 3h2v4h-2z" />
      <path fill="#ffda90" d="M8 3h1v3H8zM14 3h1v3h-1zM20 3h1v3h-1z" />

      <path fill="#d9c6a0" d="M7 12h2v2H7zM11 12h2v2h-2zM15 12h2v2h-2zM19 12h2v2h-2zM7 16h2v2H7zM7 20h2v2H7z" />

      <path fill="#b5381b" d="M16 13h2v1h-2zM15 14h4v1h-4zM14 15h6v1h-6zM13 16h8v1h-8zM12 17h10v1H12z" />
      <path fill="#e8804a" d="M16 13h1v1h-1zM15 14h1v1h-1zM14 15h1v1h-1zM13 16h1v1h-1zM12 17h1v1h-1z" />
      <path fill="#b5381b" d="M20 13h1v3h-1z" />
      <path fill="#f4755c" d="M13 18h8v6h-8z" />
      <path fill="#ff9a80" d="M13 18h1v6h-1z" />
      <path fill="#d95830" d="M20 18h1v6h-1z" />
      <path fill="#fff4dc" d="M14 19h2v2h-2zM17 20h3v4h-3z" />
      <path fill="#0e2838" d="M14 19h2v1h-2zM14 20h1v1h-1z" />
      <path fill="#ffcf6b" d="M15 20h1v1h-1z" />
      <path fill="#6b341c" d="M18 21h2v3h-2z" />
      <path fill="#ffda90" d="M18 22h1v1h-1z" />
      <path fill="#2b753f" d="M11 22h2v2h-2zM21 23h2v1h-2z" />
      <path fill="#5db359" d="M11 21h1v2h-1z" />

      <path fill="#d93878" d="M22 3h3v9h-1v-1h-1v1h-1z" />
      <path fill="#f774a8" d="M22 3h1v8h-1z" />
    </g>
  )
}

// Clínica encalada con corazón turquesa y palmera.
function ClinicArt() {
  return (
    <g>
      <path fill="#4eaec9" d="M3 3h25v5H3z" />
      <path fill="#8ad4e0" d="M3 8h25v6H3z" />
      <path fill="#c6ebe7" d="M3 14h25v10H3z" />
      <path fill="#fff9eb" d="M4 5h4v1H4zM3 6h7v1H3zM23 8h3v1h-3zM22 9h5v1h-5z" />

      <path fill="#96381c" d="M10 6h11v1H10z" />
      <path fill="#c7552a" d="M9 7h13v2H9z" />
      <path fill="#e8804a" d="M10 7h1v2h-1zM13 7h1v2h-1zM16 7h1v2h-1zM19 7h1v2h-1z" />

      <path fill="#fff8e8" d="M9 9h13v15H9zM5 15h4v9H5zM22 15h4v9h-4z" />
      <path fill="#e6cfa8" d="M20 9h2v15h-2zM24 15h2v9h-2z" />
      <path fill="#c7552a" d="M4 14h5v1H4zM22 14h5v1h-5z" />
      <path fill="#dec292" d="M9 16h13v1H9z" />

      <path fill="#0f7f80" d="M12 10h3v1h-3zM16 10h3v1h-3zM11 11h9v2h-9zM12 13h7v1h-7zM13 14h5v1h-5zM14 15h3v1h-3zM15 16h1v1h-1z" />
      <path fill="#30d5c8" d="M12 10h3v1h-3zM16 10h3v1h-3zM11 11h8v1h-8zM12 12h7v1h-7zM13 13h5v1h-5zM14 14h3v1h-3zM15 15h1v1h-1z" />
      <path fill="#c2fff5" d="M12 11h2v1h-2zM12 12h1v1h-1z" />

      <path fill="#1c682f" d="M13 18h5v6h-5z" />
      <path fill="#134b52" d="M13 18h5v1h-5z" />
      <path fill="#6fd0d0" d="M14 19h1v5h-1zM16 19h1v5h-1z" />
      <path fill="#2a8a8a" d="M15 19h1v5h-1zM13 19h1v5h-1zM17 19h1v5h-1z" />

      <path fill="#2b5785" d="M6 17h2v3H6zM23 17h2v3h-2zM10 19h2v3h-2zM19 19h2v3h-2z" />
      <path fill="#8ad4e0" d="M6 17h1v1H6zM23 17h1v1h-1zM10 19h1v1h-1zM19 19h1v1h-1z" />

      <path fill="#d9be7a" d="M3 24h25v2H3z" />
      <path fill="#fff4dc" d="M12 24h7v1h-7z" />
      <path fill="#c4a982" d="M3 26h25v2H3z" />
      <path fill="#997c5b" d="M6 26h2v1H6zM15 27h3v1h-3zM23 26h2v1h-2z" />

      <path fill="#734427" d="M5 12h1v3H5zM4 9h1v3H4z" />
      <path fill="#3da35d" d="M3 8h3v1H3zM4 7h1v1H4zM6 9h2v1H6zM5 10h1v1H5z" />
      <path fill="#2b753f" d="M3 9h1v2H3zM7 10h1v1H7zM6 11h1v1H6z" />

      <path fill="#2b753f" d="M5 22h3v2H5zM23 22h3v2h-3z" />
      <path fill="#f774a8" d="M6 22h1v1H6zM24 22h1v1h-1z" />
    </g>
  )
}

// Candado dorado sobre la noche de la bahía.
function PrivacyArt() {
  return (
    <g>
      <path fill="#19375e" d="M3 3h25v25H3z" />
      <path fill="#2b5785" d="M7 5h17v1H7zM5 7h21v17H5zM7 24h17v1H7z" />
      <path fill="#35699a" d="M9 8h13v1H9zM7 10h17v12H7zM9 22h13v1H9z" />

      <path fill="#94703c" d="M12 5h7v1h-7zM11 6h9v1h-9zM10 7h3v8h-3zM18 7h3v8h-3z" />
      <path fill="#d6dfe4" d="M12 6h7v1h-7zM11 7h1v8h-1zM19 7h1v8h-1z" />
      <path fill="#ffffff" d="M12 6h2v1h-2zM11 7h1v3h-1z" />
      <path fill="#8fa4b3" d="M12 7h1v8h-1zM18 7h1v8h-1z" />

      <path fill="#8a5a14" d="M8 13h15v1H8zM7 14h17v11H7zM8 25h15v1H8z" />
      <path fill="#f2b830" d="M8 14h15v11H8z" />
      <path fill="#ffd65c" d="M8 14h15v2H8zM8 16h2v8H8z" />
      <path fill="#fff2bd" d="M9 14h4v1H9zM8 15h1v3H8z" />
      <path fill="#d6931e" d="M21 16h2v9h-2zM8 23h13v2H8z" />
      <path fill="#b56e28" d="M10 18h11v1H10zM10 21h2v1h-2zM19 21h2v1h-2z" />

      <path fill="#4a2515" d="M14 16h3v1h-3zM13 17h5v3h-5zM14 20h3v3h-3z" />
      <path fill="#1c0d06" d="M14 17h3v2h-3zM15 19h1v3h-1z" />

      <path fill="#fff6df" d="M24 5h1v3h-1zM23 6h3v1h-3zM5 19h1v1h-1z" />
      <path fill="#bfd9ff" d="M6 5h1v1H6zM26 18h1v1h-1zM4 12h1v1H4z" />
      <path fill="#30d5c8" d="M5 26h2v1H5zM24 26h2v1h-2z" />
    </g>
  )
}

const ART: Record<StampPlace, () => JSX.Element> = {
  agency: AgencyArt,
  residence: ResidenceArt,
  projection: ProjectionArt,
  cartography: CartographyArt,
  calendar: CalendarArt,
  clinic: ClinicArt,
  privacy: PrivacyArt,
}

export function Stamp({ place }: { place: StampPlace }) {
  const Art = ART[place]
  return (
    <svg
      width={48}
      height={48}
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <StampFrame />
      <Art />
    </svg>
  )
}
