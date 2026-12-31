import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, nextTick, ref } from 'vue'
import { TARGET_YEAR, useCountdown } from '../../composables/useCountdown.js'
import { useFireworkShow } from '../../composables/useFireworkShow.js'

const midnight = new Date(TARGET_YEAR, 0, 1).getTime()
let app
let hidden

function mount(ms, automatic = false) {
  vi.setSystemTime(midnight - ms)
  const launch = vi.fn()
  const random = vi.fn()
  const level = ref('high')
  const autoMode = ref(automatic)
  let state
  app = createApp({
    setup() {
      const show = useFireworkShow(autoMode, level, launch, random)
      state = { ...show, ...useCountdown(show.play), launch, random, level, autoMode }
      return () => null
    }
  })
  app.mount(document.createElement('div'))
  return state
}

function visibility(value) {
  hidden = value
  document.dispatchEvent(new window.Event('visibilitychange'))
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'performance'] })
  hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
})

afterEach(() => {
  app?.unmount()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

it('按当地零点对齐秒数，经过日期切换后仅播放一次', () => {
  const s = mount(86400500)
  expect(s.countdown.value).toBe('1天 00时 00分 01秒')
  vi.setSystemTime(midnight - 10500)
  vi.advanceTimersByTime(500)
  expect(s.seconds.value).toBe(10)
  vi.advanceTimersByTime(9999)
  expect(s.seconds.value).toBe(1)
  expect(s.launch).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  s.play()
  expect(s.launch).toHaveBeenCalledTimes(1)
  vi.advanceTimersByTime(15000)
  expect(s.playing.value).toBe(false)
  expect(s.seconds.value).toBe(0)
  expect(vi.getTimerCount()).toBe(0)
})

it('后台跨年后只更新祝福，可以手动重播', () => {
  const s = mount(1000)
  visibility(true)
  vi.advanceTimersByTime(2000)
  visibility(false)
  expect(s.seconds.value).toBe(0)
  expect(s.launch).not.toHaveBeenCalled()
  s.play()
  expect(s.launch).toHaveBeenCalledOnce()
  visibility(true)
  expect(vi.getTimerCount()).toBe(0)
})

it('跨年后刷新不补放，跳过和自然结束均恢复自动燃放', () => {
  const s = mount(-100, true)
  expect(s.playing.value).toBe(false)
  s.play()
  vi.advanceTimersByTime(2000)
  expect(s.random).not.toHaveBeenCalled()
  s.stop()
  expect(s.random).not.toHaveBeenCalled()
  vi.advanceTimersByTime(600)
  expect(s.random).toHaveBeenCalled()
  s.random.mockClear()
  s.play()
  vi.advanceTimersByTime(15000)
  expect(s.random).not.toHaveBeenCalled()
  vi.advanceTimersByTime(600)
  expect(s.random).toHaveBeenCalled()
})

it('用户在表演中关闭自动模式，跳过后保持关闭', async () => {
  const s = mount(1000)
  s.autoMode.value = true
  await nextTick()
  expect(s.random).toHaveBeenCalledOnce()
  vi.advanceTimersByTime(1000)
  s.autoMode.value = false
  await nextTick()
  s.random.mockClear()
  s.stop()
  vi.advanceTimersByTime(2000)
  expect(s.random).not.toHaveBeenCalled()
})

it('中央齐放随画质调整，卸载后停止发射', () => {
  const s = mount(0)
  s.play()
  vi.advanceTimersByTime(4999)
  s.launch.mockClear()
  vi.advanceTimersByTime(1)
  expect(s.launch).toHaveBeenCalledTimes(3)
  s.level.value = 'low'
  vi.advanceTimersByTime(400)
  expect(s.launch).toHaveBeenCalledTimes(4)
  app.unmount()
  app = null
  visibility(false)
  vi.advanceTimersByTime(20000)
  expect(s.launch).toHaveBeenCalledTimes(4)
})
