import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'my'

const KEY = 'distromigrator:language'
const LangCtx = createContext<{ lang: Lang; setLang: (lang: Lang) => void; toggleLang: () => void; t: (en: string, my: string) => string }>({
  lang: 'en',
  setLang: () => undefined,
  toggleLang: () => undefined,
  t: (en) => en,
})

function initialLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'my' ? 'my' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang === 'my' ? 'my' : 'en'
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      // Language is a preference; the page still works without storage.
    }
  }, [lang])

  const setLang = useCallback((next: Lang) => setLangState(next), [])
  const toggleLang = useCallback(() => setLangState((current) => (current === 'my' ? 'en' : 'my')), [])
  const t = useCallback((en: string, my: string) => (lang === 'my' ? my : en), [lang])

  return <LangCtx.Provider value={{ lang, setLang, toggleLang, t }}>{children}</LangCtx.Provider>
}

export function useLang() {
  return useContext(LangCtx)
}
