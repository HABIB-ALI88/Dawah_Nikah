import { createContext, useContext, useEffect, type ReactNode } from 'react'
import type { LanguageCode } from '@/lib/types/database'
import { getTranslations } from './translations'

interface LanguageContextValue {
  lang: LanguageCode
  setLang: (lang: LanguageCode) => void
  t: ReturnType<typeof getTranslations>
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({
  children,
}: {
  initialLang?: LanguageCode
  children: ReactNode
}) {
  const lang: LanguageCode = 'bn'

  useEffect(() => {
    document.documentElement.lang = 'bn'
    document.documentElement.dataset.lang = 'bn'
  }, [])

  return (
    <LanguageContext.Provider value={{ lang, setLang: () => {}, t: getTranslations('bn') }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      lang: 'bn' as LanguageCode,
      setLang: () => {},
      t: getTranslations('bn'),
    }
  }
  return ctx
}
