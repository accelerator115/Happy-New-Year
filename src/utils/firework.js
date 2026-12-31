// 对象池用于复用粒子
const particlePool = []
const MAX_POOL_SIZE = 1000

// 质量设置
let simplifyRendering = false

export class Firework {
  constructor(x, y, color, motion) {
    this.reset(x, y, color, motion)
  }

  // 静态方法：设置渲染质量
  static setQuality(simplified = false) {
    simplifyRendering = simplified
  }

  reset(x, y, color, motion) {
    this.sprites = null
    this.x = x
    this.y = y
    this.size = Math.random() * 4 + 2
    this.speed = Math.random() * 10 + 4
    this.angle = Math.random() * Math.PI * 2
    this.velocityX = Math.cos(this.angle) * this.speed
    this.velocityY = Math.sin(this.angle) * this.speed
    this.alpha = 1
    this.decay = Math.random() * 0.012 + 0.012
    this.color = color
    this.gravity = 0.12
    this.friction = 0.97
    if (motion) {
      this.velocityX = motion.x
      this.velocityY = motion.y
      this.gravity = motion.gravity
      this.decay = motion.decay
    }
    this.brightness = 1
    this.twinkle = Math.random() * Math.PI * 2
    
    // 预计算颜色字符串（性能优化）
    this.colorStr = `rgb(${color.join(',')})`
    const [r, g, b] = color
    this.brightColorStr = `rgb(${Math.min(255, r + 80)}, ${Math.min(255, g + 80)}, ${Math.min(255, b + 80)})`
  }

  // 静态方法：从对象池获取粒子
  static acquire(x, y, color, motion) {
    let particle
    if (particlePool.length > 0) {
      particle = particlePool.pop()
      particle.reset(x, y, color, motion)
    } else {
      particle = new Firework(x, y, color, motion)
    }
    return particle
  }

  // 静态方法：归还粒子到对象池
  static release(particle) {
    if (particlePool.length < MAX_POOL_SIZE) {
      particlePool.push(particle)
    }
  }

  update(step = 1, damping = this.friction ** step) {
    this.velocityY += this.gravity * step
    this.velocityX *= damping
    this.velocityY *= damping
    this.x += this.velocityX * step
    this.y += this.velocityY * step
    this.alpha -= this.decay * step
    this.twinkle += 0.2 * step
    this.brightness = this.alpha * (0.7 + Math.sin(this.twinkle) * 0.3)
  }

  draw(ctx) {
    const effectiveBrightness = this.brightness
    const x = this.x
    const y = this.y
    const size = this.size
    
    // 简化渲染模式：只绘制核心和一层光晕
    if (simplifyRendering) {
      // 单层光晕
      ctx.globalAlpha = this.alpha * 0.3 * effectiveBrightness
      ctx.fillStyle = this.colorStr
      ctx.beginPath()
      ctx.arc(x, y, size * 1.5, 0, Math.PI * 2)
      ctx.fill()
      
      // 核心
      ctx.globalAlpha = this.alpha * effectiveBrightness
      ctx.fillStyle = this.brightColorStr
      ctx.beginPath()
      ctx.arc(x, y, size * 0.5, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    
    // 性能优化：alpha 很低时只绘制核心
    if (this.alpha < 0.3) {
      ctx.globalAlpha = this.alpha * effectiveBrightness
      ctx.fillStyle = this.colorStr
      ctx.beginPath()
      ctx.arc(x, y, size * 0.8, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    
    // 完整渲染模式
    // 外层大光晕（柔和光芒）
    ctx.globalAlpha = this.alpha * 0.15 * effectiveBrightness
    ctx.fillStyle = this.colorStr
    ctx.beginPath()
    ctx.arc(x, y, size * 2.5, 0, Math.PI * 2)
    ctx.fill()
    
    // 中层光晕（主要颜色）
    ctx.globalAlpha = this.alpha * 0.5 * effectiveBrightness
    ctx.beginPath()
    ctx.arc(x, y, size * 1.2, 0, Math.PI * 2)
    ctx.fill()
    
    // 内层亮光
    ctx.globalAlpha = this.alpha * 0.8 * effectiveBrightness
    ctx.fillStyle = this.brightColorStr
    ctx.beginPath()
    ctx.arc(x, y, size * 0.6, 0, Math.PI * 2)
    ctx.fill()
    
    // 核心白光
    ctx.globalAlpha = this.alpha * effectiveBrightness
    ctx.fillStyle = 'rgb(255, 255, 255)'
    ctx.beginPath()
    ctx.arc(x, y, size * 0.25, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function getBurstMotion(shape, index, count) {
  const angle = index / count * Math.PI * 2
  switch (shape) {
    case 'ring': {
      const radius = 9 + Math.random() * 0.6
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, gravity: 0.025, decay: 0.019 }
    }
    case 'heart':
      return {
        x: 0.58 * 16 * Math.sin(angle) ** 3,
        y: -0.58 * (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)),
        gravity: 0.033,
        decay: 0.017
      }
    case 'willow': {
      const radius = 4 + Math.random() * 6
      const arc = Math.PI + angle / 2
      return { x: Math.cos(arc) * radius, y: Math.sin(arc) * radius, gravity: 0.25, decay: 0.009 }
    }
    default:
      return undefined
  }
}
