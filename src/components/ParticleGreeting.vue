<template>
  <canvas v-if="drawn" ref="surface" class="greeting-particles" aria-hidden="true"></canvas>
  <span :class="{ 'screen-reader-text': drawn }">{{ greeting }}</span>
</template>

<script setup>
import { nextTick, onMounted, ref } from 'vue'

const props = defineProps({ year: { type: Number, required: true } })
const greeting = `新年快乐 · ${props.year}`
const drawn = ref(false)
const surface = ref(null)

onMounted(async () => {
  const mask = document.createElement('canvas')
  mask.width = 576
  mask.height = 94
  const glyph = mask.getContext('2d', { willReadFrequently: true })
  if (!glyph) return
  glyph.font = '800 65px system-ui, sans-serif'
  glyph.textAlign = 'center'
  glyph.textBaseline = 'middle'
  glyph.fillText(greeting, mask.width / 2, 49, mask.width - 20)
  const pixels = glyph.getImageData(0, 0, mask.width, mask.height).data

  drawn.value = true
  await nextTick()
  if (!surface.value) return
  surface.value.width = mask.width
  surface.value.height = mask.height
  const ctx = surface.value.getContext('2d')
  if (!ctx) {
    drawn.value = false
    return
  }
  const colors = ['#fff3cb', '#ffe49c', '#ffc468']
  for (let y = 2; y < mask.height; y += 3) {
    for (let x = 2; x < mask.width; x += 3) {
      if (pixels[(y * mask.width + x) * 4 + 3] < 120) continue
      ctx.fillStyle = colors[((x + y - 4) / 3) % colors.length]
      ctx.beginPath()
      ctx.arc(x, y, 1.23, 0, Math.PI * 2)
      ctx.fill()
    }
  }
})
</script>

<style scoped>
.greeting-particles {
  position: static;
  display: block;
  width: min(288px, 54vw);
  height: auto;
  filter: drop-shadow(0 0 9px #f4ad5666);
  animation: appear 850ms ease-out both;
}

.screen-reader-text {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

@keyframes appear {
  from { opacity: 0; transform: scale(0.94); }
  to { opacity: 1; transform: scale(1); }
}
</style>
