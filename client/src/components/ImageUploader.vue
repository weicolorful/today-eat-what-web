<template>
  <div class="image-uploader">
    <div class="upload-grid">
      <div v-for="(img, idx) in images" :key="idx" class="upload-item">
        <img :src="img.url" alt="" />
        <button class="remove-btn" @click="removeImage(idx)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <div v-if="img.loading" class="upload-loading"><div class="spinner"></div></div>
      </div>

      <label v-if="images.length < maxCount" class="upload-add">
        <input type="file" accept="image/*" multiple :disabled="images.length >= maxCount" @change="handleSelect" />
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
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
.upload-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }

.upload-item, .upload-add {
  position: relative; aspect-ratio: 1; border-radius: var(--radius-md); overflow: hidden;
}
.upload-item img { width: 100%; height: 100%; object-fit: cover; }

.remove-btn {
  position: absolute; top: 6px; right: 6px;
  width: 26px; height: 26px; border-radius: 50%;
  background: rgba(0,0,0,0.5); backdrop-filter: blur(8px);
  color: white; display: flex; align-items: center; justify-content: center;
  opacity: 0; transition: opacity 0.2s;
}
.upload-item:hover .remove-btn { opacity: 1; }

.upload-loading {
  position: absolute; inset: 0; background: rgba(0,0,0,0.3);
  backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center;
}
.spinner { width: 22px; height: 22px; border: 2px solid rgba(255,255,255,0.2); border-top-color: white; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.upload-add {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  background: rgba(255,255,255,0.08); border: 2px dashed rgba(255,255,255,0.2);
  color: var(--text-secondary); cursor: pointer; transition: all 0.3s var(--ease);
}
.upload-add:hover { background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.4); color: white; }
.upload-add input { display: none; }
.add-label { font-size: 13px; font-weight: 500; }
.add-hint { font-size: 11px; opacity: 0.5; }
</style>
