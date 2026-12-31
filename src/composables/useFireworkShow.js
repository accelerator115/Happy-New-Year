import { onMounted, onUnmounted, ref, watch } from 'vue'

export function useFireworkShow(autoMode, level, launch, launchRandom) {
  const playing = ref(false)
  let timer
  let startTime

  // 自动模式和表演共用一个定时器，保留用户的开关选择。
  function scheduleAuto() {
    if (!autoMode.value || playing.value || document.hidden) return
    timer = setTimeout(() => {
      launchRandom()
      scheduleAuto()
    }, 100 + Math.random() * 500)
  }

  watch(autoMode, enabled => {
    if (playing.value || document.hidden) return
    clearTimeout(timer)
    if (enabled) {
      launchRandom()
      scheduleAuto()
    }
  })

  function stop() {
    clearTimeout(timer)
    playing.value = false
    scheduleAuto()
  }

  function volley(beat) {
    const elapsed = performance.now() - startTime
    if (elapsed >= 15000 || document.hidden) return stop()
    const fire = (x, y, shape) => launch(window.innerWidth * x, window.innerHeight * y, shape)
    const side = beat % 2 ? 1 : -1
    let interval
    if (elapsed < 5000) {
      fire(0.5 + side * 0.26, 0.6 - beat * 0.025, 'ring')
      interval = 500
    } else if (elapsed < 11000) {
      fire(0.5, 0.42, beat % 2 ? 'heart' : 'ring')
      if (level.value !== 'low') fire(0.5 + side * 0.2, 0.56, 'ring')
      if (level.value === 'high') fire(0.5 - side * 0.2, 0.56, 'ring')
      interval = 400
    } else {
      fire(0.5 + side * (15000 - elapsed) / 20000, 0.5, 'willow')
      interval = 700 + (elapsed - 11000) / 4
    }
    timer = setTimeout(() => volley(beat + 1), Math.min(interval, 15000 - elapsed))
  }

  function play() {
    if (playing.value || document.hidden) return
    clearTimeout(timer)
    playing.value = true
    startTime = performance.now()
    volley(0)
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', stop)
    scheduleAuto()
  })
  onUnmounted(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', stop)
  })
  return { playing, play, stop }
}
