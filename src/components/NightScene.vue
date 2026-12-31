<template>
  <div class="night" aria-hidden="true">
    <canvas ref="scene" @contextrestored="scheduleRedraw"></canvas>
    <canvas ref="bursts" :class="{ hidden: active }" @contextrestored="scheduleRedraw"></canvas>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { paintSky, paintBursts } from '../utils/nightSky.js'

const props = defineProps({ reflections: Boolean, active: Boolean })
const scene = ref(null)
const bursts = ref(null)
let timer

function redraw() {
  const { width, height } = scene.value.getBoundingClientRect()
  const scale = Math.min(window.devicePixelRatio || 1, 1.5)
  for (const canvas of [scene.value, bursts.value]) {
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) continue
    ctx.scale(scale, scale)
    if (canvas === scene.value) paintSky(ctx, width, height, props.reflections)
    else if (!props.active) paintBursts(ctx, width, height)
  }
}

function scheduleRedraw() {
  clearTimeout(timer)
  timer = setTimeout(redraw, 150)
}
watch(() => props.reflections, scheduleRedraw)
onMounted(() => {
  redraw()
  window.addEventListener('resize', scheduleRedraw)
})
onUnmounted(() => {
  clearTimeout(timer)
  window.removeEventListener('resize', scheduleRedraw)
})
</script>

<style scoped>
.night, canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.night {
  background: linear-gradient(#060d23, #192a52 52%, #87577a 76%, #101c39 85%, #060f24);
}
canvas { transition: opacity .55s ease; }
.hidden { opacity: 0; }
</style>
