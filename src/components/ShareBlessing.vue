<template>
  <div class="share">
    <label>
      昵称（可选，最多 24 字）
      <input v-model="name" maxlength="48" autocomplete="nickname">
    </label>
    <label>
      祝福语（最多 100 字）
      <textarea v-model="message" maxlength="200" rows="2"></textarea>
    </label>
    <div v-if="preview.message" class="share-preview">
      <small>预览</small>
      <p>{{ preview.message }}</p>
      <small v-if="preview.name">来自 {{ preview.name }}</small>
    </div>
    <button type="button" :disabled="!preview.message" @click="copyLink">
      复制祝福链接
    </button>
    <input
      v-if="manualLink"
      :value="manualLink"
      aria-label="祝福链接"
      readonly
      @focus="$event.target.select()"
    >
    <small v-if="status" role="status">{{ status }}</small>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { makeBlessingLink, normalizeBlessing } from '../utils/sharedBlessing.js'

const name = ref('')
const message = ref('')
const status = ref('')
const manualLink = ref('')
const preview = computed(() => normalizeBlessing(name.value, message.value))

watch([name, message], () => {
  status.value = ''
  manualLink.value = ''
})

async function copyLink(event) {
  const button = event.currentTarget
  const link = makeBlessingLink(window.location.href, name.value, message.value)
  if (!link) return
  try {
    await navigator.clipboard.writeText(link)
    status.value = '祝福链接已复制'
  } catch {
    manualLink.value = link
    status.value = '请手动复制链接'
    await nextTick()
    button.nextElementSibling?.focus()
  }
}
</script>

<style scoped>
label { display: grid; gap: 6px; }
textarea { resize: vertical; }
.share-preview { overflow-wrap: anywhere; padding: 10px; border-left: 2px solid var(--gold); }
.share-preview p { white-space: pre-wrap; margin: 5px 0; }
small { color: #c8d1e3; }
button {
  min-height: 46px;
  border: 0;
  border-radius: 14px;
  background: var(--gold);
  color: #302118;
  font: 600 15px system-ui;
  cursor: pointer;
}
button:disabled { opacity: .45; cursor: default; }
</style>
