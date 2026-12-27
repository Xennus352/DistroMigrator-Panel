import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { applySeasonToDom, detectSeason, type Season } from './season'

export type Theme = 'light' | 'dark'

const KEY = 'distromigrator:theme'
const ThemeCtx = createContext<{ theme: Theme; season: Season; setTheme: (theme: Theme) => void; toggleTheme: (origin?: HTMLElement | null) => void }>({
  theme: 'light',
  season: 'winter',
  setTheme: () => undefined,
  toggleTheme: () => undefined,
})

function storedTheme(): Theme | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw === 'dark' || raw === 'light' ? raw : null
  } catch {
    return null
  }
}

function initialTheme(): Theme {
  const stored = storedTheme()
  if (stored) return stored
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme)
  const [season] = useState<Season>(() => detectSeason())

  useEffect(() => {
    applySeasonToDom(season)
  }, [season])

  useEffect(() => {
    const root = document.documentElement
    root.dataset['theme'] = theme
    root.style.colorScheme = theme
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      // Theme is a preference; the page still works without storage.
    }
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#090d16' : '#e9eef5')
  }, [theme])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => {
      if (!storedTheme()) setThemeState(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement
    root.classList.add('theme-transition')
    window.setTimeout(() => root.classList.remove('theme-transition'), 520)
    setThemeState(next)
  }, [])

  const toggleTheme = useCallback(
    (origin?: HTMLElement | null) => {
      const next: Theme = theme === 'dark' ? 'light' : 'dark'
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }
      if (reduce || !doc.startViewTransition || document.hidden) {
        setTheme(next)
        return
      }
      const rect = origin?.getBoundingClientRect()
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 60
      const y = rect ? rect.top + rect.height / 2 : 40
      document.documentElement.style.setProperty('--theme-x', `${x}px`)
      document.documentElement.style.setProperty('--theme-y', `${y}px`)
      let applied = false
      const apply = () => {
        applied = true
        setTheme(next)
      }
      const transition = doc.startViewTransition(apply)
      // Background/throttled tabs can hold the snapshot longer than expected;
      // never leave the theme stuck if the transition callback is delayed.
      window.setTimeout(() => {
        if (!applied) apply()
      }, 220)
      transition.ready.catch(() => undefined)
    },
    [theme, setTheme],
  )

  return <ThemeCtx.Provider value={{ theme, season, setTheme, toggleTheme }}>{children}</ThemeCtx.Provider>
}

export function useTheme() {
  return useContext(ThemeCtx)
}
