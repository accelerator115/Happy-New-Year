// 固定随机序列，让画质切换和横竖屏切换后仍是同一片夜空。
function randomSequence() {
  let seed = 671
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function halo(ctx, x, y, radius, tint) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, tint)
  light.addColorStop(1, 'transparent')
  ctx.fillStyle = light
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

export function paintSky(ctx, width, height, reflections) {
  const random = randomSequence()
  const horizon = height * 0.79
  const moon = Math.min(width, height) * 0.024
  const mx = width * 0.81
  const my = height * (width > height ? 0.19 : 0.34)
  halo(ctx, mx, my, moon * 5, '#ffca8255')
  ctx.fillStyle = '#ffe8bd'
  ctx.beginPath()
  ctx.arc(mx, my, moon, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < width * height / 3400; i++) {
    const x = random() * width
    const y = random() * horizon
    ctx.fillStyle = i % 3 ? '#fff5d87a' : '#bcd9ff90'
    const size = random() * 1.6
    ctx.fillRect(x, y, size, size)
    if (i % 19 === 0) {
      ctx.fillRect(x - 2, y, 5, 0.7)
      ctx.fillRect(x, y - 2, 0.7, 5)
    }
  }

  // 远山、两层天际线和岸边灯光
  ctx.fillStyle = '#293153'
  ctx.beginPath()
  ctx.moveTo(0, horizon)
  for (let x = 0; x <= width + 10; x += 10) {
    const ridge = 0.09 + Math.sin(x / 75) * 0.022 + Math.sin(x / 29) * 0.01
    ctx.lineTo(x, horizon - height * (ridge + random() * 0.008))
  }
  ctx.lineTo(width, horizon)
  ctx.fill()
  for (const layer of [0, 1]) {
    for (let x = 0; x < width;) {
      const w = 6 + random() * (layer ? 24 : 12)
      const h = height * (0.018 + random() * 0.085 + Math.abs(x / width - 0.5) * 0.08)
      const top = horizon - h
      ctx.fillStyle = layer ? '#0b162f' : '#202748'
      ctx.fillRect(x, top, w, h + 1)
      if (random() < 0.22) {
        ctx.fillRect(x + w * 0.2, top - 4, w * 0.6, 5)
        ctx.fillRect(x + w * 0.5, top - 15, 1, 15)
      }
      for (let y = top + 4; y < horizon - 3; y += 5) {
        for (let col = x + 3; col < x + w - 2; col += 4) {
          if (random() < 0.72) continue
          ctx.fillStyle = random() < 0.6 ? '#ffc28095' : '#99caff60'
          ctx.fillRect(col, y, 1.8, 1.4)
        }
      }
      x += w + random() * 2
    }
  }
  const water = ctx.createLinearGradient(0, horizon, 0, height)
  water.addColorStop(0, '#263454')
  water.addColorStop(1, '#050e20')
  ctx.fillStyle = water
  ctx.fillRect(0, horizon, width, height - horizon)
  for (let x = 0; x < width; x += 4 + random() * 14) {
    ctx.fillStyle = '#ffd393'
    ctx.fillRect(x, horizon, 2, 1)
    if (!reflections) continue
    const length = height * random() * 0.16
    for (let y = 2; y < length; y += random() * 5 + 1) {
      ctx.globalAlpha = (1 - y / length) * random() * 0.44
      ctx.fillRect(x + (random() - 0.5) * (y / 5), horizon + y, 2 + random() * 6, 1)
    }
    ctx.globalAlpha = 1
  }
}

export function paintBursts(ctx, width, height) {
  const random = randomSequence()
  const tall = height > width
  const size = Math.min(width, height)
  const blooms = [
    [0.21, tall ? 0.41 : 0.35, 0.22, '#ffbd76'],
    [0.76, tall ? 0.51 : 0.44, 0.175, '#ff9da9'],
    [0.48, tall ? 0.56 : 0.54, 0.09, '#a0cfff']
  ]
  for (const [left, top, scale, tint] of blooms) {
    const x = left * width
    const y = top * height
    const radius = size * scale
    halo(ctx, x, y, radius, tint + '25')
    halo(ctx, x, y, radius * 0.22, tint + '75')
    for (let ray = 0; ray < 122; ray++) {
      const angle = random() * 2 * Math.PI
      const distance = radius * Math.sqrt(random())
      const dx = Math.cos(angle) * distance
      const dy = Math.sin(angle) * distance
      const drop = radius * (0.08 + random() * 0.2)
      ctx.fillStyle = ray % 4 ? tint : '#fff5d8'
      for (let t = 0.08; t < 1; t += 0.012 + random() * 0.05) {
        const dot = (0.4 + random()) * (t > 0.93 ? 1.7 : 1)
        ctx.globalAlpha = (0.14 + t * 0.86) * random()
        ctx.fillRect(x + dx * t, y + dy * t + drop * t * t, dot, dot)
      }
    }
    ctx.globalAlpha = 1
  }
}
