<template>
  <div
    class="firework-app"
    @click="handleClick"
    @touchstart="handleTouch"
  >
    <NightScene :active="hasLaunched" :reflections="performanceLevel === 'high' && !pauseReflections" />
    <canvas ref="canvas" class="firework-canvas"></canvas>
    <canvas ref="gpuCanvas" class="firework-canvas" aria-hidden="true"></canvas>
    
    <header class="app-header">
      <h1 v-if="seconds">
        <span class="subtitle">距 {{ TARGET_YEAR }} 年还有</span>
        <span class="clock" :class="{ finale: seconds <= 10 }" role="timer">
          <span v-for="part in digits" :key="part.unit" class="digit">
            {{ part.value }}<small>{{ part.unit }}</small>
          </span>
        </span>
      </h1>
      <template v-else>
        <h1>
          <ParticleGreeting v-if="performanceLevel !== 'low'" :year="TARGET_YEAR" />
          <span v-else>新年快乐 · {{ TARGET_YEAR }}</span>
        </h1>
        <button class="show-action" type="button" @click.stop="playing ? stop() : play()">
          {{ playing ? '跳过表演' : '重播烟花' }}
        </button>
      </template>
    </header>

    <ControlPanel 
      :colors="colors"
      :fps="currentFPS"
      :selected-color-index="selectedColorIndex"
      :show-blessings="showBlessings"
      :auto-mode="autoMode"
      :auto-quality="autoQuality"
      :performance-level="performanceLevel"
      :sound-enabled="soundEnabled"
      :sound-unavailable="soundUnavailable"
      @select-color="selectColor"
      @add-blessing="sendWish"
      @toggle-blessings="showBlessings = !showBlessings"
      @toggle-auto-mode="autoMode = !autoMode"
      @toggle-auto-quality="toggleAutoQuality"
      @set-quality="setQuality"
      @toggle-sound="toggleSound"
    />
    
    <aside v-if="sharedBlessing" class="shared-blessing" aria-label="收到的祝福">
      <p>{{ sharedBlessing.message }}</p>
      <small v-if="sharedBlessing.name">来自 {{ sharedBlessing.name }}</small>
    </aside>
    <p v-else-if="!autoMode && !playing && !hasLaunched" class="instructions">
      <MousePointerClick :size="17" />轻点夜空，绽放烟花
    </p>

    <BlessingText 
      v-for="blessing in activeBlessings" 
      :key="blessing.id"
      :blessing="blessing"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { MousePointerClick } from 'lucide-vue-next'
import ControlPanel from './components/ControlPanel.vue'
import BlessingText from './components/BlessingText.vue'
import NightScene from './components/NightScene.vue'
import ParticleGreeting from './components/ParticleGreeting.vue'
import { useFireworks } from './composables/useFireworks.js'
import { useBlessings } from './composables/useBlessings.js'
import { usePerformance } from './composables/usePerformance.js'
import { TARGET_YEAR, useCountdown } from './composables/useCountdown.js'
import { useFireworkShow } from './composables/useFireworkShow.js'
import { useFireworkSound } from './composables/useFireworkSound.js'
import { readBlessing } from './utils/sharedBlessing.js'
import { startDevToolsDetection, stopDevToolsDetection } from './utils/devtools-detector.js'

const hasLaunched = ref(false)
const canvas = ref(null)
const gpuCanvas = ref(null)
const selectedColorIndex = ref(0)
const showBlessings = ref(false)  // 控制是否显示祝福语
const autoMode = ref(false)  // 控制是否自动放烟花
const sharedBlessing = readBlessing(window.location.href)
const { enabled: soundEnabled, unavailable: soundUnavailable, toggle: toggleSound, play: playSound } = useFireworkSound()

// 防抖控制
let lastFireworkTime = 0
const BASE_DEBOUNCE_INTERVAL = 100  // 基础防抖间隔 100ms

// 性能管理
const { 
  performanceLevel,
  currentFPS,
  fpsSampleCount,
  autoQuality,
  getQualitySettings,
  toggleAutoQuality,
  setPerformanceLevel
} = usePerformance()

const qualitySettings = computed(() => getQualitySettings())

// Use composables
const { createFireworkParticles, fireworks } = useFireworks(canvas, qualitySettings, gpuCanvas)
const { activeBlessings, addCustomBlessing, showBlessing } = useBlessings()

// 画质控制方法
const setQuality = (level) => {
  setPerformanceLevel(level)
}

const colors = [
  { 
    rgb: null,  // 随机模式不需要固定 RGB
    gradient: 'linear-gradient(135deg, #ff3232 0%, #ffa500 25%, #ffd700 50%, #32ff32 75%, #32c8ff 100%)',
    name: '随机',
    isRandom: true
  },
  { 
    rgb: [255, 50, 50], 
    gradient: 'linear-gradient(135deg, #ff3232 0%, #ff6b6b 100%)',
    name: '红色'
  },
  { 
    rgb: [255, 165, 0], 
    gradient: 'linear-gradient(135deg, #ffa500 0%, #ffcc00 100%)',
    name: '橙色'
  },
  { 
    rgb: [255, 215, 0], 
    gradient: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)',
    name: '金色'
  },
  { 
    rgb: [50, 255, 50], 
    gradient: 'linear-gradient(135deg, #32ff32 0%, #6bff6b 100%)',
    name: '绿色'
  },
  { 
    rgb: [50, 200, 255], 
    gradient: 'linear-gradient(135deg, #32c8ff 0%, #6bd8ff 100%)',
    name: '蓝色'
  },
  { 
    rgb: [200, 100, 255], 
    gradient: 'linear-gradient(135deg, #c864ff 0%, #da8fff 100%)',
    name: '紫色'
  },
  { 
    rgb: [255, 105, 180], 
    gradient: 'linear-gradient(135deg, #ff69b4 0%, #ff8fd4 100%)',
    name: '粉色'
  }
]

const selectColor = (index) => {
  selectedColorIndex.value = index
}

const createFirework = (x, y, shape, wish) => {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return
  hasLaunched.value = true
  
  const selectedColor = colors[selectedColorIndex.value]
  
  // 如果是随机模式，随机选择一个非随机的颜色
  let color
  if (selectedColor.isRandom) {
    const normalColors = colors.filter(c => !c.isRandom)
    color = normalColors[Math.floor(Math.random() * normalColors.length)]
  } else {
    color = selectedColor
  }
  
  // Create firework particles
  createFireworkParticles(x, y, color.rgb, shape)
  playSound()
  
  // Show blessing (only if enabled)
  if (showBlessings.value) {
    showBlessing(x, y, color.rgb, wish)
  }
}

let pendingWish
function sendWish(text) {
  addCustomBlessing(text)
  showBlessings.value = true
  // 收起软键盘后再用恢复的视口计算烟花中心。
  let height = window.innerHeight
  const start = performance.now()
  let lastResize = start
  function launch(now) {
    if (height !== window.innerHeight) {
      height = window.innerHeight
      lastResize = now
    }
    if (window.matchMedia('(pointer: coarse)').matches && now - start < 800 &&
        (now - start < 360 || now - lastResize < 120)) {
      pendingWish = requestAnimationFrame(launch)
      return
    }
    const y = window.innerHeight * (window.innerHeight < 500 ? 0.66 : 0.56)
    createFirework(window.innerWidth / 2, y, 'heart', text)
  }
  pendingWish = requestAnimationFrame(launch)
}

const handleClick = (event) => {
  // 只在点击 canvas 或主容器时触发烟花
  if (event.target.tagName === 'CANVAS' || event.target.classList.contains('firework-app')) {
    // 自适应防抖检查（粒子越多，间隔越长）
    const now = performance.now()
    const particleCount = fireworks.value.length
    const adaptiveInterval = BASE_DEBOUNCE_INTERVAL + Math.floor(particleCount / 500) * 50
    
    if (now - lastFireworkTime < adaptiveInterval) {
      return  // 距离上次烟花太近，忽略
    }
    lastFireworkTime = now
    
    const x = event.clientX
    const y = event.clientY
    createFirework(x, y)
  }
}

const handleTouch = (event) => {
  // 只在触摸 canvas 或主容器时触发烟花
  if (event.target.tagName === 'CANVAS' || event.target.classList.contains('firework-app')) {
    // 自适应防抖检查（粒子越多，间隔越长）
    const now = performance.now()
    const particleCount = fireworks.value.length
    const adaptiveInterval = BASE_DEBOUNCE_INTERVAL + Math.floor(particleCount / 500) * 50
    
    if (now - lastFireworkTime < adaptiveInterval) {
      return  // 距离上次烟花太近，忽略
    }
    lastFireworkTime = now
    
    event.preventDefault()
    const x = event.touches[0]?.clientX
    const y = event.touches[0]?.clientY
    createFirework(x, y)
  }
}

// 自动放烟花功能
const createRandomFirework = () => {
  if (!canvas.value) return
  
  const width = window.innerWidth
  const height = window.innerHeight
  
  // 在屏幕中间区域随机位置放烟花（避免边缘）
  const x = Math.random() * (width * 0.8) + width * 0.1
  const y = Math.random() * (height * 0.7) + height * 0.15
  
  createFirework(x, y)
}

const { playing, play, stop } = useFireworkShow(
  autoMode, performanceLevel, createFirework, createRandomFirework
)
const { seconds } = useCountdown(play)
const digits = computed(() => {
  const time = seconds.value
  if (time <= 10) return [{ value: time, unit: '秒' }]
  const parts = [
    [Math.floor(time / 86400), '天'],
    [Math.floor(time / 3600) % 24, '时'],
    [Math.floor(time / 60) % 60, '分'],
    [time % 60, '秒']
  ]
  return parts.map(([value, unit]) => ({ value: String(value).padStart(2, '0'), unit }))
})
const pauseReflections = ref(false)
let slowSamples = 0

watch(playing, () => {
  slowSamples = 0
  pauseReflections.value = false
})

watch(fpsSampleCount, () => {
  if (!playing.value || performanceLevel.value !== 'high') return
  slowSamples = currentFPS.value < 45 ? slowSamples + 1 : 0
  if (slowSamples >= 2) pauseReflections.value = true
})

// 组件挂载时启动开发者工具检测
onMounted(() => {
  startDevToolsDetection()
})

// 组件卸载时清理定时器
onUnmounted(() => {
  cancelAnimationFrame(pendingWish)
  stopDevToolsDetection()
})
</script>

<style scoped>
.firework-app {
  --bottom: max(22px, env(safe-area-inset-bottom));
  --gold: #ffda9b;
  position: relative;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  color: #fff6e5;
  cursor: crosshair;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.firework-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.app-header {
  position: absolute;
  top: max(13%, calc(env(safe-area-inset-top) + 66px));
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  pointer-events: none;
  white-space: nowrap;
  user-select: none;
  text-shadow: 0 2px 16px #071127;
}
h1 { font-size: clamp(24px, 4vw, 44px); font-weight: 500; }
.subtitle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font: 500 clamp(14px, 1.4vw, 18px) system-ui;
  letter-spacing: .16em;
  color: var(--gold);
}
.subtitle::before, .subtitle::after {
  content: '';
  width: 44px;
  height: 1px;
  background: linear-gradient(90deg, transparent, #ffd890bf);
}
.subtitle::after { transform: rotate(180deg); }
.clock {
  display: flex;
  justify-content: center;
  margin-top: 12px;
  gap: clamp(12px, 2.1vw, 34px);
  font: 400 clamp(30px, min(9.6vw, 9vh), 86px)/1.12 Georgia, 'Times New Roman', serif;
  font-variant-numeric: tabular-nums;
}
.digit { display: flex; align-items: baseline; gap: .12em; }
.digit small { font: 400 clamp(12px, 1.3vw, 17px) system-ui; color: #f4d5aa; }
.finale { font-size: min(17vh, 25vw); }
.show-action {
  margin-top: 12px;
  min-height: 44px;
  padding: 0 22px;
  background: #14213bd9;
  color: var(--gold);
  border: 1px solid #ffda9b66;
  border-radius: 28px;
  pointer-events: auto;
  cursor: pointer;
}
.instructions, .shared-blessing {
  position: absolute;
  bottom: calc(var(--bottom) + 88px);
  left: 50%;
  transform: translateX(-50%);
  font-size: 14px;
  text-align: center;
}
.instructions {
  display: flex;
  gap: 8px;
  align-items: center;
  white-space: nowrap;
  color: #f6ebde;
  text-shadow: 0 1px 5px #000, 0 0 12px #000;
  pointer-events: none;
}
.shared-blessing {
  max-height: 25dvh;
  width: min(410px, 90vw);
  overflow: auto;
  padding: 14px;
  background: #0e1831ed;
  border-radius: 18px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  cursor: auto;
  touch-action: pan-y;
}
.shared-blessing small { color: var(--gold); }
@media (max-width: 520px) {
  .app-header { top: max(16%, calc(env(safe-area-inset-top) + 66px)); }
  .clock { gap: 3.2vw; }
}
@media (max-height: 500px) {
  .firework-app { --bottom: max(8px, env(safe-area-inset-bottom)); }
  .app-header { top: max(10px, env(safe-area-inset-top)); }
  .subtitle { font-size: 12px; }
  .clock { margin-top: 4px; font-size: min(5vw, 36px); gap: 12px; }
  .instructions { display: none; }
  .shared-blessing { bottom: calc(var(--bottom) + 64px); }
  .show-action { margin-top: 2px; }
}
@media (max-height: 500px) and (max-width: 650px) {
  .app-header { top: 58px; }
}
</style>
