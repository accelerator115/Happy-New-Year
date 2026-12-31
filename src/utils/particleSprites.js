const SIZE = 48
const CENTER = SIZE / 2
const cache = new Map()

function makeSprite(color, glow) {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  // Keep tiny cached sprites readable across GPU context resets.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null

  const [red, green, blue] = color
  const tint = `${red}, ${green}, ${blue}`
  const radius = glow ? CENTER : CENTER * 0.62
  const gradient = ctx.createRadialGradient(CENTER, CENTER, 0, CENTER, CENTER, radius)
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
  gradient.addColorStop(0.16, `rgba(${tint}, 0.82)`)
  gradient.addColorStop(0.46, `rgba(${tint}, 0.28)`)
  gradient.addColorStop(1, `rgba(${tint}, 0)`)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, SIZE, SIZE)
  return canvas
}

export function getParticleSprites(color) {
  const key = color.join(',')
  if (!cache.has(key)) {
    if (cache.size >= 32) cache.delete(cache.keys().next().value)
    cache.set(key, { glow: makeSprite(color, true), compact: makeSprite(color, false) })
  }
  return cache.get(key)
}
