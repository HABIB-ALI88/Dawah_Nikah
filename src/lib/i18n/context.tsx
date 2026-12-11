import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { LanguageCode } from '@/lib/types/database'
import { getTranslations } from './translations'

interface LanguageContextValue {
  lang: LanguageCode
  setLang: (lang: LanguageCode) => void
  t: ReturnType<typeof getTranslations>
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({
  initialLang = 'en',
  children,
}: {
  initialLang?: LanguageCode
  children: ReactNode
}) {
  const [lang, setLangState] = useState<LanguageCode>(initialLang)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('dn_lang')
      if (saved === 'bn' || saved === 'en') {
        setLangState(saved)
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.lang = lang
  }, [lang])

  const setLang = (next: LanguageCode) => {
    setLangState(next)
    try {
      window.localStorage.setItem('dn_lang', next)
      document.cookie = `dn_lang=${next}; path=/; max-age=31536000; SameSite=Lax`
    } catch {
      // ignore
    }
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: getTranslations(lang) }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      lang: 'en' as LanguageCode,
      setLang: () => {},
      t: getTranslations('en'),
    }
  }
  return ctx
}
