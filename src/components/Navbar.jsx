import { useEffect, useRef, useState } from 'react'
import { accents, site } from '../data/content.js'
import { useTheme } from '../hooks/useTheme.js'
import { MoonIcon, PaletteIcon, SunIcon } from './Icons.jsx'

function PaletteSwitcher({ accent, setAccent }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const button = useRef(null)

  useEffect(() => {
    if (!open) return
    const outside = (e) => {
      if (!root.current.contains(e.target)) setOpen(false)
    }
    const escape = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div className="palette" ref={root}>
      <button ref={button} type="button" className="icon-button" aria-label="Change accent colour"
        aria-expanded={open} aria-controls="palette-menu" onClick={() => setOpen(!open)}>
        <PaletteIcon />
      </button>
      {open && (
        <div className="palette-menu" id="palette-menu" role="group" aria-label="Accent colour">
          {accents.map(({ id, label }) => (
            <button key={id} type="button" className="swatch" data-accent={id} aria-label={label} title={label}
              aria-pressed={accent === id} onClick={() => setAccent(id)} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const { theme, toggleTheme, accent, setAccent } = useTheme()
  return (
    <header className="navbar">
      <a className="logo" href="#top" aria-label={`${site.logo.first} ${site.logo.last}, back to top`}>
        <span className="logo-first">{site.logo.first}</span>
        <span className="logo-last">{site.logo.last}</span>
      </a>
      <nav aria-label="Main">
        {site.nav.map(({ label, href }) => (
          <a key={href} className="nav-link" href={href}>{label}</a>
        ))}
      </nav>
      <div className="nav-tools">
        <PaletteSwitcher accent={accent} setAccent={setAccent} />
        <button type="button" className="icon-button" onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  )
}
