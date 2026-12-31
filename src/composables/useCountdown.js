import { computed, onMounted, onUnmounted, ref } from 'vue'

export const TARGET_YEAR = 2027

export function useCountdown(onMidnight) {
  const target = new Date(TARGET_YEAR, 0, 1).getTime()
  const remaining = () => Math.max(0, target - Date.now())
  const seconds = ref(Math.ceil(remaining() / 1000))
  const countdown = computed(() => {
    const n = seconds.value
    const pad = value => String(Math.floor(value) % 60).padStart(2, '0')
    const hours = String(Math.floor(n / 3600) % 24).padStart(2, '0')
    return `${Math.floor(n / 86400)}天 ${hours}时 ${pad(n / 60)}分 ${pad(n)}秒`
  })
  let timer

  function tick(allowShow = false) {
    clearTimeout(timer)
    if (!seconds.value || document.hidden) return
    const ms = remaining()
    seconds.value = Math.ceil(ms / 1000)
    if (ms > 0) {
      timer = setTimeout(() => tick(true), ms % 1000 || 1000)
    } else if (allowShow) {
      onMidnight()
    }
  }

  // 恢复前台时只校准读数，避免补放后台错过的表演。
  const sync = () => tick()
  onMounted(() => {
    sync()
    document.addEventListener('visibilitychange', sync)
  })
  onUnmounted(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', sync)
  })
  return { seconds, countdown }
}
