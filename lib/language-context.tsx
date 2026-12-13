"use client"

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { translations, type Dictionary, type Language } from "./translations"
import { withViewTransition } from "./view-transition"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  toggleLanguage: () => void
  t: Dictionary
}

const STORAGE_KEY = "lang"
const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

let sessionLanguage: Language | undefined

function readLanguage(): Language {
  if (sessionLanguage) return sessionLanguage
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "es"
  } catch {
    return "es"
  }
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update)
  window.addEventListener("portfolio-language", update)
  return () => {
    window.removeEventListener("storage", update)
    window.removeEventListener("portfolio-language", update)
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore<Language>(subscribe, readLanguage, () => "es")

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = useCallback((lang: Language) => {
    withViewTransition("vt-fade", () => flushSync(() => {
      try {
        localStorage.setItem(STORAGE_KEY, lang)
        sessionLanguage = undefined
      } catch {
        sessionLanguage = lang
      }
      window.dispatchEvent(new Event("portfolio-language"))
    }))
  }, [])

  const toggleLanguage = useCallback(
    () => setLanguage(language === "en" ? "es" : "en"),
    [language, setLanguage],
  )

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
