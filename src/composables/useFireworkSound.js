import { onMounted, onUnmounted, ref } from 'vue'

export function useFireworkSound() {
  const enabled = ref(false)
  const unavailable = ref(false)
  let context
  let effect
  let activeSource
  let generation = 0
  let lastPlayed = -Infinity

  function stop() {
    if (activeSource) activeSource.stop()
    activeSource = null
  }

  function createEffect() {
    const rate = context.sampleRate
    const buffer = context.createBuffer(1, Math.round(rate * 0.85), rate)
    const samples = buffer.getChannelData(0)
    let lowNoise = 0
    let phase = 0
    for (let index = 0; index < samples.length; index++) {
      const time = index / rate
      const noise = Math.random() * 2 - 1
      lowNoise += (noise - lowNoise) * 0.06
      if (time < 0.24) {
        const progress = time / 0.24
        phase += (310 + 880 * progress) * 2 * Math.PI / rate
        samples[index] = (Math.sin(phase) * 0.055 + noise * 0.035) * Math.sin(Math.PI * progress)
      } else {
        const decay = time - 0.24
        samples[index] = (noise * 0.12 + lowNoise * 0.42) * Math.exp(-decay * 9)
      }
    }
    return buffer
  }

  async function toggle() {
    if (enabled.value) {
      generation++
      enabled.value = false
      stop()
      return
    }
    const attempt = ++generation
    try {
      context ||= new window.AudioContext()
      await context.resume()
      if (attempt !== generation) return
      effect ||= createEffect()
      enabled.value = true
      unavailable.value = false
    } catch {
      if (attempt === generation) unavailable.value = true
    }
  }

  function play() {
    if (!enabled.value || document.hidden || context.state !== 'running') return
    const now = context.currentTime
    if (now - lastPlayed < effect.duration) return
    lastPlayed = now
    const source = context.createBufferSource()
    source.buffer = effect
    source.connect(context.destination)
    source.onended = () => {
      source.disconnect()
      if (activeSource === source) activeSource = null
    }
    activeSource = source
    source.start()
  }

  function handleVisibility() {
    if (document.hidden) {
      stop()
      lastPlayed = -Infinity
    }
  }

  onMounted(() => document.addEventListener('visibilitychange', handleVisibility))
  onUnmounted(() => {
    generation++
    document.removeEventListener('visibilitychange', handleVisibility)
    stop()
    if (context) context.close().catch(() => {})
  })
  return { enabled, unavailable, toggle, play }
}
