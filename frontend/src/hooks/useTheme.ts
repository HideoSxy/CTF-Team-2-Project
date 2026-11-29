import { useCallback, useState } from 'react'

export type Theme = 'dark' | 'light'

function readTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

/** Тема хранится в data-theme на <html> и в localStorage (начальное значение ставит скрипт в index.html). */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme)

  const toggle = useCallback(() => {
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* localStorage может быть недоступен – тема просто не запомнится */
    }
    setTheme(next)
  }, [])

  return { theme, toggle }
}
