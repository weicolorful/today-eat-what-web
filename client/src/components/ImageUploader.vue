<template>
  <div class="image-uploader">
    <div class="upload-grid">
      <div v-for="(img, idx) in images" :key="idx" class="upload-item">
        <img :src="img.url" alt="" />
        <button class="remove-btn" @click="removeImage(idx)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <div v-if="img.loading" class="upload-loading"><div class="spinner"></div></div>
      </div>

      <label v-if="images.length < maxCount" class="upload-add">
        <input type="file" accept="image/*" multiple :disabled="images.length >= maxCount" @change="handleSelect" />
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        <span class="add-label">添加图片</span>
        <span class="add-hint">{{ images.length }}/{{ maxCount }}</span>
      </label>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { uploadApi } from '../api'

const props = defineProps({ maxCount: { type: Number, default: 9 } })
const emit = defineEmits(['update:urls'])
const images = ref([])

async function handleSelect(e) {
  const files = Array.from(e.target.files)
  if (!files.length) return
  const toUpload = files.slice(0, props.maxCount - images.value.length)
  for (const file of toUpload) {
    const tempUrl = URL.createObjectURL(file)
    const idx = images.value.length
    images.value.push({ url: tempUrl, loading: true, serverUrl: '' })
    try {
      const res = await uploadApi.single(file)
      if (res.code === 0) { images.value[idx].serverUrl = res.data.url; images.value[idx].loading = false }
      else images.value.splice(idx, 1)
    } catch { images.value.splice(idx, 1) }
  }
  emit('update:urls', images.value.filter(i => i.serverUrl).map(i => i.serverUrl))
  e.target.value = ''
}

function removeImage(idx) { images.value.splice(idx, 1); emit('update:urls', images.value.filter(i => i.serverUrl).map(i => i.serverUrl)) }
function reset() { images.value = []; emit('update:urls', []) }
defineExpose({ reset })
</script>

<style scoped>
.upload-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }

.upload-item, .upload-add {
  position: relative; aspect-ratio: 1; border-radius: var(--radius-md); overflow: hidden;
}
.upload-item img { width: 100%; height: 100%; object-fit: cover; }

.remove-btn {
  position: absolute; top: 5px; right: 5px;
  width: 22px; height: 22px; border-radius: 50%;
  background: rgba(255,255,255,0.85);
  backdrop-filter: blur(8px);
  color: var(--text); display: flex; align-items: center; justify-content: center;
  opacity: 0; transition: opacity 0.2s;
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
  border: 0.5px solid rgba(0,0,0,0.06);
}
.upload-item:hover .remove-btn { opacity: 1; }

.upload-loading {
  position: absolute; inset: 0; background: rgba(255,255,255,0.6);
  backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center;
}
.spinner { width: 20px; height: 20px; border: 2px solid rgba(0,0,0,0.06); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.upload-add {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  background: rgba(255,255,255,0.55);
  border: 1.5px dashed rgba(0,0,0,0.1);
  color: var(--text-secondary); cursor: pointer; transition: all 0.25s var(--ease);
}
.upload-add:hover {
  background: rgba(255,255,255,0.8);
  border-color: var(--primary);
  color: var(--primary);
}
.upload-add input { display: none; }
.add-label { font-size: 12px; font-weight: 500; }
.add-hint { font-size: 10px; opacity: 0.4; }
</style>
