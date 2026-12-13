import { defineConfig, globalIgnores } from "eslint/config"
import next from "eslint-config-next/core-web-vitals"
import typescript from "eslint-config-next/typescript"

export default defineConfig([
  ...next,
  ...typescript,
  globalIgnores([".next/**", ".kilo/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    files: ["components/ui/carousel.tsx", "components/ui/use-mobile.tsx", "hooks/use-mobile.ts"],
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  {
    files: ["components/ui/sidebar.tsx"],
    rules: { "react-hooks/purity": "warn" },
  },
])
