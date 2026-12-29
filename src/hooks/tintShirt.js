import manifest from '../data/avatar.json'

// Recolours the red sweater and nothing else. A pixel is treated as "something
// plus some red wool"; only the red part is swapped, so the knit, the folds and
// the cream and navy pattern all survive.

export const SHIRT_TOP = 500 // artwork row above which there is no sweater

const { head, center } = manifest
// Skin within a head frame: the neck, plus the chin on the side he turns to.
const NECK = { left: 200, right: 460, bottom: 705 }
const CHIN = { left: 140, right: 520, bottom: 566, turned: 7 }
const HANDS = 985 // row in the body where the hands start
const RED = { base: 32, excess: 155 } // the wool's own colour, split the same way

const ramp = (v, a, b) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** '#rrggbb' → how much each channel gets per unit of red, or null to leave the red. */
export function readTint(hex) {
  const m = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex.trim())
  return m && m.slice(1).map((v) => (parseInt(v, 16) - RED.base) / RED.excess)
}

/** Returns a canvas with the part of `image` from SHIRT_TOP down, recoloured. */
export function tintShirt(image, scale, part, tint, frame = center) {
  const chinLeft = frame < center - CHIN.turned ? CHIN.left : NECK.left
  const chinRight = frame > center + CHIN.turned && frame <= manifest.right ? CHIN.right : NECK.right
  const isSkin = (x, y) => {
    if (part === 'body') return y > HANDS
    if (y < CHIN.bottom) return x > chinLeft && x < chinRight
    return y < NECK.bottom && x > NECK.left && x < NECK.right
  }
  const top = SHIRT_TOP * scale
  const width = (part === 'head' ? head.width : manifest.width) * scale
  const height = (part === 'head' ? head.height : manifest.height) * scale - top
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, -top)
  const pixels = ctx.getImageData(0, 0, width, height)
  const d = pixels.data
  const [tr, tg, tb] = tint

  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    if (!d[i + 3]) continue
    const r = d[i]
    const g = d[i + 1]
    const b = d[i + 2]
    const base = Math.max(g, b)
    let red = r - base
    if (red <= 0) continue

    // Cream yarn is only slightly warm: leave it cream.
    red *= ramp(red / r, 0.08, 0.3)

    // Skin is reddish too. Where there is skin, take only what is clearly wool.
    const x = (p % width) / scale
    const y = Math.floor(p / width) / scale + SHIRT_TOP
    if (isSkin(x, y)) red *= ramp((r - base - Math.max(0, g - b)) / r, 0.32, 0.52)

    d[i] = r - red + red * tr
    d[i + 1] = g + red * tg
    d[i + 2] = b + red * tb
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas
}
