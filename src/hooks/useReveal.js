import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

const SETTLE = 220 // ms an item must stay in view, so jumping past it does not open it
const GAP = 420 // ms between two items opening, so they open one after another
let lastOpened = 0

/** Is `el` above the section that `hash` points to? */
function isBefore(el, hash) {
  const target = hash.length > 1 && document.getElementById(hash.slice(1))
  return !!target && !!(el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)
}

/** True once the element has been scrolled into view. It never goes back to false. */
export function useReveal(ref) {
  const [seen, setSeen] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (seen) return
    let timer
    const open = () => {
      const now = performance.now()
      const wait = lastOpened + GAP - now
      if (wait > 0) {
        timer = setTimeout(open, wait) // another item is opening; go after it
        return
      }
      lastOpened = now
      setSeen(true)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (!entry.isIntersecting) return
        timer = setTimeout(open, SETTLE)
      },
      { rootMargin: '0px 0px -22% 0px' },
    )
    observer.observe(ref.current)

    // Before a jump to a section, open what lies above it at once. Otherwise it
    // would open on the way and push the section out of place.
    const el = ref.current
    const jump = (e) => {
      const link = e.target.closest?.('a[href^="#"]')
      if (!link || !isBefore(el, link.getAttribute('href'))) return
      const root = document.documentElement
      root.classList.add('instant')
      flushSync(() => setSeen(true))
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('instant')))
    }
    document.addEventListener('click', jump, true)
    return () => {
      document.removeEventListener('click', jump, true)
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [ref, seen])

  return seen
}
