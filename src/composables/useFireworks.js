import { shallowRef, onMounted, onUnmounted, watch } from 'vue'
import { Firework, getBurstMotion } from '../utils/firework.js'
import { getParticleSprites } from '../utils/particleSprites.js'
import { createWebglFireworks } from '../utils/webglFireworks.js'

const SIMULATION_FRAME = 1000 / 60
const TRAIL_TAIL_MS = 320

export function useFireworks(canvasRef, qualitySettings, gpuCanvasRef) {
  const fireworks = shallowRef([])
  let ctx = null
  let gpu = null
  let gpuCanvas = null
  let animationId = null
  let lastTime = 0
  let lastRender = 0
  let trailUntil = 0
  let frameInterval = SIMULATION_FRAME
  let canvasWidth = 0
  let canvasHeight = 0
  let MAX_PARTICLES = 3000
  let PARTICLES_PER_FIREWORK = 200
  let enableGlow = true
  let trailAlpha = 0.05
  let canvasScale = 1
  let maxDpr = 1.5

  const resizeCanvas = () => {
    if (canvasRef.value) {
      const dpr = window.devicePixelRatio || 1
      const surface = gpu ? gpuCanvas : canvasRef.value
      const rect = surface.getBoundingClientRect()
      
      // 保存未缩放的尺寸
      canvasWidth = rect.width
      canvasHeight = rect.height
      
      // 应用质量缩放
      const effectiveDPR = Math.min(dpr * canvasScale, maxDpr)
      const width = Math.max(1, Math.round(canvasWidth * effectiveDPR))
      const height = Math.max(1, Math.round(canvasHeight * effectiveDPR))
      if (surface.width !== width) surface.width = width
      if (surface.height !== height) surface.height = height
      gpu?.resize(canvasWidth, canvasHeight, effectiveDPR)
      ctx?.setTransform(effectiveDPR, 0, 0, effectiveDPR, 0, 0)
    }
  }

  // 监听质量设置变化
  watch(() => qualitySettings.value, (settings) => {
    if (settings) {
      MAX_PARTICLES = settings.maxParticles
      PARTICLES_PER_FIREWORK = settings.particlesPerFirework
      enableGlow = settings.enableGlow
      trailAlpha = settings.trailAlpha
      frameInterval = 1000 / settings.targetFPS
      canvasScale = settings.canvasScale
      maxDpr = settings.maxDpr ?? 1.5
      Firework.setQuality(settings.simplifyRendering)
      resizeCanvas()
    }
  }, { immediate: true })

  const createFireworkParticles = (x, y, color, shape) => {
    // 检查粒子数量限制
    if (fireworks.value.length >= MAX_PARTICLES) {
      return
    }
    
    // 根据质量设置调整粒子数量
    // 造型烟花按轮廓均匀布点，粒子较少时也能保持形状。
    const baseCount = shape ? Math.round(PARTICLES_PER_FIREWORK * 0.38) : PARTICLES_PER_FIREWORK
    const variance = baseCount * 0.3
    const particleCount = Math.min(
      Math.floor(baseCount + Math.random() * variance),
      MAX_PARTICLES - fireworks.value.length
    )
    
    const sprites = gpu ? null : getParticleSprites(color)
    for (let i = 0; i < particleCount; i++) {
      const particle = Firework.acquire(x, y, color, getBurstMotion(shape, i, particleCount))
      particle.sprites = sprites
      fireworks.value.push(particle)
    }
    if (animationId === null && (gpu || ctx)) {
      lastTime = lastRender = performance.now()
      animationId = requestAnimationFrame(animate)
    }
  }

  const animate = (currentTime) => {
    if ((!gpu && !ctx) || !canvasRef.value) return

    // 帧率控制
    const deltaTime = currentTime - lastTime
    if (deltaTime + 0.2 < frameInterval) {
      animationId = requestAnimationFrame(animate)
      return
    }
    lastTime += Math.max(1, Math.floor((deltaTime + 0.2) / frameInterval)) * frameInterval
    const step = Math.min((currentTime - lastRender) / SIMULATION_FRAME, 3)
    lastRender = currentTime

    const particles = fireworks.value
    const decay = 1 - (1 - trailAlpha) ** step
    if (gpu) {
      gpu.begin(particles.length, decay)
    } else {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = '#000'
      ctx.globalAlpha = decay
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)
      ctx.globalCompositeOperation = 'lighter'
    }
    if (particles.length) trailUntil = currentTime + TRAIL_TAIL_MS
    let alive = 0
    const damping = 0.97 ** step
    for (const particle of particles) {
      particle.update(step, damping)
      
      if (particle.alpha <= 0) {
        Firework.release(particle)
      } else {
        particles[alive++] = particle
        const radius = particle.size * 2.5
        const { x, y } = particle
        if (x < -radius || y < -radius || x > canvasWidth + radius || y > canvasHeight + radius) continue
        if (gpu) {
          gpu.add(particle, radius * (enableGlow ? 2 : 1.24))
          continue
        }
        const sprite = enableGlow ? particle.sprites?.glow : particle.sprites?.compact
        if (sprite) {
          ctx.globalAlpha = particle.alpha * particle.brightness
          ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2)
        } else {
          particle.draw(ctx)
        }
      }
    }
    particles.length = alive
    if (gpu) gpu.flush()
    else ctx.globalAlpha = 1
    if (alive || currentTime < trailUntil) {
      animationId = requestAnimationFrame(animate)
    } else {
      if (gpu) gpu.clear()
      else ctx.clearRect(0, 0, canvasWidth + 1, canvasHeight + 1)
      animationId = null
    }
  }

  const useCanvasFallback = () => {
    gpu?.dispose()
    gpu = null
    if (gpuCanvas) gpuCanvas.style.display = 'none'
    canvasRef.value.style.display = 'block'
    ctx = canvasRef.value.getContext('2d', {
      alpha: true,
      desynchronized: false,
      willReadFrequently: false
    })
    for (const particle of fireworks.value) particle.sprites = getParticleSprites(particle.color)
    resizeCanvas()
  }

  const init = () => {
    if (!canvasRef.value) return
    gpuCanvas = gpuCanvasRef?.value
    if (gpuCanvas) gpu = createWebglFireworks(gpuCanvas)
    if (gpu) {
      canvasRef.value.style.display = 'none'
      gpuCanvas.addEventListener('webglcontextlost', useCanvasFallback)
      resizeCanvas()
    } else {
      useCanvasFallback()
    }
    window.addEventListener('resize', resizeCanvas)
    canvasRef.value.addEventListener('contextrestored', resizeCanvas)
  }

  const cleanup = () => {
    canvasRef.value?.removeEventListener('contextrestored', resizeCanvas)
    gpuCanvas?.removeEventListener('webglcontextlost', useCanvasFallback)
    gpu?.dispose()
    window.removeEventListener('resize', resizeCanvas)
    if (animationId !== null) {
      cancelAnimationFrame(animationId)
    }
    for (const particle of fireworks.value) Firework.release(particle)
    fireworks.value.length = 0
  }

  onMounted(init)
  onUnmounted(cleanup)

  return {
    createFireworkParticles,
    fireworks  // 导出粒子数组用于自适应防抖
  }
}
