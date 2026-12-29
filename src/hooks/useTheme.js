import { useEffect, useState } from 'react'

// Keeps one <html data-*> attribute in sync with state and localStorage.
// index.html sets the first value before React loads.
function useRootSetting(key) {
  const [value, setValue] = useState(() => document.documentElement.dataset[key])

  useEffect(() => {
    document.documentElement.dataset[key] = value
  }, [key, value])

  const choose = (next) => {
    setValue(next)
    try {
      localStorage.setItem(key, next)
    } catch {
      // storage can be blocked; the choice still holds for this visit
    }
  }
  return [value, choose]
}

export function useTheme() {
  const [theme, setTheme] = useRootSetting('theme')
  const [accent, setAccent] = useRootSetting('accent')
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')
  return { theme, toggleTheme, accent, setAccent }
}
