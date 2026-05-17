import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
type Resolved = 'light' | 'dark'

type Ctx = {
  mode: ThemeMode
  resolved: Resolved
  setMode: (m: ThemeMode) => void
}

const ThemeCtx = createContext<Ctx | null>(null)
const STORAGE_KEY = 'cagnotte-theme'

function resolve(mode: ThemeMode): Resolved {
  if (mode !== 'system') return mode
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'system'
    return (localStorage.getItem(STORAGE_KEY) as ThemeMode) ?? 'system'
  })
  const [resolved, setResolved] = useState<Resolved>(() => resolve(mode))

  useEffect(() => {
    const r = resolve(mode)
    setResolved(r)
    document.documentElement.classList.toggle('dark', r === 'dark')
  }, [mode])

  useEffect(() => {
    if (mode !== 'system') return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      const r = resolve('system')
      setResolved(r)
      document.documentElement.classList.toggle('dark', r === 'dark')
    }
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [mode])

  function setMode(m: ThemeMode) {
    setModeState(m)
    localStorage.setItem(STORAGE_KEY, m)
  }

  return <ThemeCtx.Provider value={{ mode, resolved, setMode }}>{children}</ThemeCtx.Provider>
}

export function useTheme() {
  const c = useContext(ThemeCtx)
  if (!c) throw new Error('useTheme must be inside ThemeProvider')
  return c
}
