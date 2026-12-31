<template>
  <div class="controls" @click.stop @touchstart.stop>
    <div class="topbar">
      <div class="brand">
        <Sparkles :size="23" />烟花祈愿
      </div>
      <button :aria-label="soundEnabled ? '关闭音效' : '开启音效'" :aria-pressed="soundEnabled" @click="emit('toggle-sound')">
        <Volume2 v-if="soundEnabled" /><VolumeX v-else />
      </button>
      <button aria-label="设置" @click="open('设置')">
        <SlidersHorizontal />
      </button>
    </div>
    <small v-if="soundUnavailable" role="status" class="notice">当前浏览器无法播放音效</small>

    <nav aria-label="烟花控制" class="dock">
      <button :aria-pressed="autoMode" @click="emit('toggle-auto-mode')">
        <Pause v-if="autoMode" /><Play v-else />{{ autoMode ? '暂停' : '自动' }}
      </button>
      <button @click="open('烟花颜色')">
        <span class="swatch" :style="{ background: colors[selectedColorIndex].gradient }"></span>颜色
      </button>
      <button class="primary" @click="open('写祝福')">
        <PenLine />写祝福
      </button>
      <button @click="open('分享祝福')">
        <Share2 />分享
      </button>
    </nav>

    <dialog ref="sheet" aria-labelledby="panel-title" @click.self="sheet.close()">
      <div class="panel">
        <header>
          <h2 id="panel-title">
            {{ section }}
          </h2>
          <button aria-label="关闭" @click="sheet.close()">
            <X />
          </button>
        </header>
        <div v-if="section === '烟花颜色'" class="palette">
          <button
            v-for="(color, index) in colors"
            :key="color.name"
            :aria-pressed="index === selectedColorIndex"
            @click="emit('select-color', index); sheet.close()"
          >
            <span class="swatch" :style="{ background: color.gradient }">
              <Check v-if="index === selectedColorIndex" />
            </span>
            {{ color.name }}
          </button>
        </div>
        <form v-if="section === '写祝福'" @submit.prevent="sendWish">
          <label for="wish">随烟花绽放的祝福</label>
          <input id="wish" ref="wishInput" v-model="customBlessing" maxlength="32" placeholder="愿你所愿，皆有回响" autocomplete="off">
          <button class="primary" :disabled="!customBlessing.trim()">
            <Sparkles />燃放祝福
          </button>
        </form>
        <ShareBlessing v-show="section === '分享祝福'" />
        <div v-if="section === '设置'" class="settings">
          <button class="switch" role="switch" :aria-checked="showBlessings" @click="emit('toggle-blessings')">
            燃放时显示祝福语<span></span>
          </button>
          <div class="quality-label">
            <span>画质</span>
            <small>{{ levels[performanceLevel] }} · {{ fps }} FPS</small>
          </div>
          <div class="quality" role="group" aria-label="画质">
            <button
              v-for="(label, key) in levels"
              :key="key"
              :aria-pressed="autoQuality ? key === 'auto' : key === performanceLevel"
              @click="setLevel(key)"
            >
              {{ label }}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  </div>
</template>

<script setup>
import { nextTick, ref } from 'vue'
import { Sparkles, Volume2, VolumeX, SlidersHorizontal, Play, Pause, PenLine, Share2, X, Check } from 'lucide-vue-next'
import ShareBlessing from './ShareBlessing.vue'

const props = defineProps({
  colors: { type: Array, required: true },
  fps: Number,
  selectedColorIndex: Number,
  showBlessings: Boolean,
  autoMode: Boolean,
  autoQuality: Boolean,
  performanceLevel: String,
  soundEnabled: Boolean,
  soundUnavailable: Boolean
})

const emit = defineEmits(['select-color', 'add-blessing', 'toggle-blessings', 'toggle-auto-mode', 'toggle-auto-quality', 'set-quality', 'toggle-sound'])

const customBlessing = ref('')

const levels = { auto: '自动', low: '流畅', medium: '均衡', high: '高清' }
const section = ref('')
const sheet = ref(null)
const wishInput = ref(null)

async function open(title) {
  section.value = title
  await nextTick()
  sheet.value.showModal()
  if (title === '写祝福') wishInput.value.focus()
}

function sendWish() {
  const text = customBlessing.value.trim()
  if (!text) return
  sheet.value.close()
  emit('add-blessing', text)
  customBlessing.value = ''
}

function setLevel(key) {
  if ((key === 'auto') !== props.autoQuality) emit('toggle-auto-quality')
  if (key !== 'auto') emit('set-quality', key)
}
</script>

<style scoped>
.controls { cursor: auto; }
.topbar, .dock {
  display: flex;
  align-items: center;
  position: absolute;
  z-index: 8;
  gap: 8px;
}
.topbar {
  inset: max(20px, env(safe-area-inset-top)) max(4vw, env(safe-area-inset-right)) auto max(4vw, env(safe-area-inset-left));
  pointer-events: none;
}
.brand {
  margin-right: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 19px;
  letter-spacing: .1em;
}
.brand svg { color: var(--gold); }
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: transparent;
  border: 0;
  color: inherit;
  border-radius: 14px;
  min-height: 44px;
  min-width: 44px;
  cursor: pointer;
  font: 500 15px system-ui;
  transition: background-color .16s, transform .16s;
}
button svg { width: 20px; height: 20px; stroke-width: 1.8; }
.topbar button, header button {
  pointer-events: auto;
  border: 1px solid #ffffff30;
  border-radius: 50%;
  background: #101b34d9;
}
button[aria-pressed=true] { background: #ffd69222; color: var(--gold); }
button:active { transform: scale(.96); }
button:disabled { opacity: .45; cursor: default; }
.notice { position: absolute; top: 72px; right: 20px; }
.dock {
  left: 50%;
  bottom: var(--bottom);
  transform: translateX(-50%);
  padding: 8px;
  border: 1px solid #ffffff35;
  border-radius: 24px;
  background: #10192ef5;
  box-shadow: 0 12px 34px #02081570;
}
.dock button { padding: 0 20px; min-height: 48px; white-space: nowrap; }
.primary { color: #302118; background: linear-gradient(110deg,#ffebc1,#ffc77d); font-weight: 650; }
.swatch { width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; }
dialog {
  margin: auto;
  width: min(410px, calc(100% - 28px));
  max-width: none;
  max-height: calc(100dvh - 32px);
  border: 1px solid #ffffff30;
  border-radius: 24px;
  background: #141e35;
  color: #fff6e9;
  box-shadow: 0 20px 80px #03081a9e;
  overscroll-behavior: contain;
  touch-action: pan-y;
}
dialog::backdrop { background: #02081899; }
.panel { padding: 18px 24px 26px; }
header, .switch, .quality-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
header { margin-bottom: 18px; }
h2 { font-size: 20px; font-weight: 600; }
.palette, .quality { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.palette button { flex-direction: column; padding: 10px 0; font-size: 13px; }
.palette .swatch { width: 34px; height: 34px; color: #10172b; }
.switch { width: 100%; }
.switch span { width: 44px; padding: 3px; background: #566078; border-radius: 20px; }
.switch span::before { content: ''; display: block; width: 19px; height: 19px; background: white; border-radius: 50%; }
.switch[aria-checked=true] span { background: var(--gold); }
.switch[aria-checked=true] span::before { margin-left: auto; background: #1c253a; }
.quality-label { margin: 20px 0 10px; font-size: 15px; }
small { color: #c1cbdf; }
.quality { padding: 4px; gap: 2px; background: #0a1226; border-radius: 16px; }
.quality button { font-size: 14px; }
form, .panel :deep(.share) { display: grid; gap: 12px; font-size: 14px; }
.panel :deep(input), .panel :deep(textarea) {
  width: 100%;
  padding: 13px;
  border-radius: 12px;
  background: #0a1327;
  border: 1px solid #ffffff33;
  font: 16px/1.4 system-ui;
  color: white;
}
.panel :deep(input::placeholder) { color: #98a6bf; }
@media (hover:hover) {
  button:hover:not(:disabled) { background-color: #ffffff1a; }
  .primary:hover { filter: brightness(1.08); }
}
@media (max-width: 540px) {
  .topbar { top: max(12px, env(safe-area-inset-top)); }
  .brand { font-size: 16px; }
  .dock { width: min(390px, 94vw); gap: 2px; padding: 6px; }
  .dock button { flex: 1; flex-direction: column; gap: 4px; padding: 5px 0; font-size: 12px; }
  .dock .primary { flex: 1.2; }
  dialog {
    margin: auto auto 0;
    border-radius: 24px 24px 0 0;
    width: 100%;
    max-height: calc(100dvh - max(20px, env(safe-area-inset-top)));
  }
  .panel { padding: 14px 20px max(24px, env(safe-area-inset-bottom)); }
}
@media (max-height: 500px) {
  .topbar { top: max(6px, env(safe-area-inset-top)); }
  .dock { padding: 4px; border-radius: 19px; }
  .dock button { padding: 0 14px; min-height: 44px; }
}
</style>
