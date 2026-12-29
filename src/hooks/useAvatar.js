import { useEffect } from 'react'
import manifest from '../data/avatar.json'
import { avatar } from '../data/content.js'
import { SHIRT_TOP, readTint, tintShirt } from './tintShirt.js'

const { width, height, head, frames: COUNT, left: LEFT, center: CENTER, right: RIGHT, blink } = manifest

const FEEL = {
  track: 0.13, // seconds to catch up with the cursor
  home: 0.32, // seconds to settle back to centre
  reach: 0.8, // share of the half-width that gives a full turn
  blinkEvery: [2600, 5600], // ms between blinks at rest
  blinkFrame: 42, // ms per blink frame
  glance: 0.3, // seconds to turn during the hello and after a tap
  hold: 1100, // ms a tap keeps his attention
}
const BLINK = [...blink, ...[...blink].reverse()]

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

async function loadImage(url) {
  const img = new Image()
  img.src = url
  await img.decode()
  // An ImageBitmap is already decoded, so the first draw never stutters.
  return window.createImageBitmap ? createImageBitmap(img) : img
}

/**
 * Turns the head towards the pointer while it is over `areaRef`.
 * The canvas has the same pixel size as the artwork and CSS scales it, so the
 * head always lands on whole pixels and no seam can show around it.
 */
export function useAvatar(canvasRef, areaRef) {
  useEffect(() => {
    const canvas = canvasRef.current
    const area = areaRef.current
    const ctx = canvas.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const size = matchMedia('(max-width: 700px)').matches ? 'sm' : 'lg'
    const k = manifest.sizes[size]
    const url = (name) => `${import.meta.env.BASE_URL}avatar/${size}/${name}.webp`
    const box = [head.x * k, head.y * k, head.width * k, head.height * k]

    canvas.width = width * k
    canvas.height = height * k

    let stopped = false
    let ready = false
    let body = null
    const frames = new Array(COUNT)
    let raf = 0
    let last = 0
    let drawn = ''
    let pos = CENTER
    let vel = 0
    let target = CENTER
    let smooth = FEEL.home
    let blinkAt = Infinity
    let blinkStart = 0

    // ---------- Sweater colour ----------
    // Follows --shirt, which each accent sets. A frame is recoloured the first
    // time it is drawn in a new colour, then kept.
    let tint = null
    let shirts = []
    const readShirt = () => {
      const hex = getComputedStyle(document.documentElement).getPropertyValue('--shirt')
      tint = avatar.shirtFollowsPalette ? readTint(hex) : null
      shirts = []
    }
    const drawHead = (i) => {
      if (!tint) return ctx.drawImage(frames[i], ...box)
      shirts[i] ??= tintShirt(frames[i], k, 'head', tint, i)
      const [x, y, w] = box
      const top = SHIRT_TOP * k
      ctx.drawImage(frames[i], 0, 0, w, top, x, y, w, top)
      ctx.drawImage(shirts[i], x, y + top)
    }
    const drawBody = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(body, 0, 0)
      if (!tint) return
      ctx.clearRect(0, SHIRT_TOP * k, canvas.width, canvas.height)
      ctx.drawImage(tintShirt(body, k, 'body', tint), 0, SHIRT_TOP * k)
    }
    const repaint = () => {
      readShirt()
      if (!frames[CENTER]) return
      drawBody()
      const at = Number(canvas.dataset.frame ?? CENTER)
      drawn = ''
      paint(at)
    }
    const accentChange = new MutationObserver(repaint)
    accentChange.observe(document.documentElement, { attributeFilter: ['data-accent'] })

    // ---------- Drawing ----------
    const paint = (a, b = a, t = 0) => {
      const key = `${a}:${b}:${t}`
      if (key === drawn) return
      drawn = key
      ctx.clearRect(...box)
      // Adding the two weighted frames is a true cross-fade, edges included.
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 1 - t
      drawHead(a)
      if (t > 0) {
        ctx.globalAlpha = t
        drawHead(b)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      canvas.dataset.frame = t > 0.5 ? b : a
    }

    const paintTurn = () => {
      const a = clamp(Math.floor(pos), LEFT, RIGHT)
      const b = Math.min(a + 1, RIGHT)
      // Steep blend: a frame is nearly always sharp, never a lingering double.
      const t = clamp((pos - a - 0.25) / 0.5, 0, 1)
      paint(a, b, Math.round(t * t * (3 - 2 * t) * 50) / 50)
    }

    // ---------- Motion ----------
    // Critically damped spring: no overshoot, same feel at any refresh rate.
    const spring = (dt) => {
      const o = 2 / smooth
      const x = o * dt
      const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)
      const d = pos - target
      const m = (vel + o * d) * dt
      vel = (vel - o * m) * e
      pos = target + (d + m) * e
      if (Math.abs(pos - target) < 0.004 && Math.abs(vel) < 0.02) {
        pos = target
        vel = 0
      }
    }

    const planBlink = (now) => {
      const [a, b] = FEEL.blinkEvery
      blinkStart = 0
      blinkAt = now + a + Math.random() * (b - a)
    }

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      spring(dt)
      if (pos !== CENTER || target !== CENTER) {
        planBlink(now)
        return paintTurn()
      }
      if (!blinkStart && now >= blinkAt) blinkStart = now
      if (blinkStart) {
        const f = BLINK[Math.floor((now - blinkStart) / FEEL.blinkFrame)]
        if (f !== undefined) return paint(f)
        planBlink(now)
      }
      paintTurn()
    }

    // Runs only when it can be seen and motion is allowed.
    let visible = true
    const update = () => {
      cancelAnimationFrame(raf)
      if (stopped || !ready) return
      if (still.matches) {
        pos = target = CENTER
        vel = 0
        return paintTurn()
      }
      if (document.hidden || !visible) return
      last = performance.now()
      planBlink(last)
      raf = requestAnimationFrame(tick)
    }

    // ---------- Input ----------
    const home = () => {
      target = CENTER
      smooth = FEEL.home
    }
    // Listens on the window so the floating navbar does not count as leaving.
    const follow = (e) => {
      const r = area.getBoundingClientRect()
      if (e.clientY < r.top || e.clientY > r.bottom) return home()
      const c = canvas.getBoundingClientRect()
      const mid = c.left + c.width / 2
      const n = clamp((e.clientX - mid) / ((r.width / 2) * FEEL.reach), -1, 1)
      // a little quicker near the middle, softer towards a full turn
      const turn = Math.sign(n) * Math.abs(n) ** 0.85
      const span = turn < 0 ? CENTER - LEFT : RIGHT - CENTER
      target = CENTER + Math.round(turn * span) // whole frames, so it settles sharp
      smooth = FEEL.track
    }

    // Touch: a tap makes him look there, a sideways drag moves the head. Scrolling
    // up and down is ignored, so the head never twitches while reading.
    let touch = null
    let timers = []
    const later = (fn, ms) => timers.push(setTimeout(fn, ms))
    const calm = () => {
      timers.forEach(clearTimeout)
      timers = []
    }
    const down = (e) => {
      if (e.pointerType === 'mouse') return follow(e)
      touch = { x: e.clientX, y: e.clientY, drag: false }
    }
    const move = (e) => {
      if (e.pointerType === 'mouse') return follow(e)
      if (!touch) return
      const dx = Math.abs(e.clientX - touch.x)
      if (!touch.drag && (dx < 8 || dx < Math.abs(e.clientY - touch.y))) return
      if (!touch.drag) calm()
      touch.drag = true
      follow(e)
    }
    const up = (e) => {
      if (e.pointerType === 'mouse' || !touch) return
      const tapped = !touch.drag
      touch = null
      if (!tapped) return home()
      calm()
      follow(e)
      smooth = FEEL.glance
      later(home, FEEL.hold)
    }
    const cancel = () => {
      if (touch?.drag) home()
      touch = null
    }

    // On a touch screen he looks around once to show that he moves, then rests.
    const hello = () => {
      if (!matchMedia('(hover: none)').matches || still.matches) return
      const look = (frame) => () => {
        target = frame
        smooth = FEEL.glance
      }
      later(look(LEFT), 500)
      later(look(RIGHT), 1500)
      later(home, 2600)
    }

    const listeners = [
      [window, 'pointermove', move],
      [window, 'pointerdown', down],
      [window, 'pointerup', up],
      [window, 'pointercancel', cancel],
      [window, 'blur', home],
      [document.documentElement, 'pointerleave', (e) => e.pointerType !== 'touch' && home()],
      [document, 'visibilitychange', update],
      [still, 'change', update],
    ]
    listeners.forEach(([t, type, fn]) => t.addEventListener(type, fn))
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    seen.observe(canvas)

    // ---------- Loading: centre pose first, then every other frame ----------
    const name = (i) => String(i).padStart(2, '0')
    ;(async () => {
      try {
        ;[body, frames[CENTER]] = await Promise.all([loadImage(url('body')), loadImage(url(name(CENTER)))])
        if (stopped) return
        repaint()
        canvas.dataset.state = 'shown'
        if (still.matches) await new Promise((go) => still.addEventListener('change', go, { once: true }))
        await Promise.all(
          Array.from({ length: COUNT }, async (_, i) => {
            if (!frames[i]) frames[i] = await loadImage(url(name(i)))
          }),
        )
        if (stopped) return
        ready = true
        canvas.dataset.state = 'ready'
        update()
        hello()
      } catch (err) {
        console.error('Avatar frames failed to load', err)
      }
    })()

    return () => {
      stopped = true
      calm()
      cancelAnimationFrame(raf)
      seen.disconnect()
      accentChange.disconnect()
      listeners.forEach(([t, type, fn]) => t.removeEventListener(type, fn))
      ;[body, ...frames].forEach((b) => b?.close?.())
    }
  }, [canvasRef, areaRef])
}
