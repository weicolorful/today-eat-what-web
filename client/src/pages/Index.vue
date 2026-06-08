<template>
  <div class="page">
    <section class="hero">
      <div class="container">
        <h1 class="headline">记录你的<br/>每一餐</h1>
        <p class="hero-desc">拍下今天的美食，分享给社区里的朋友们。</p>
      </div>
    </section>

    <section class="record-section">
      <div class="container">
        <div class="record-card">
          <div class="group">
            <h3 class="group-label">选择餐次</h3>
            <div class="meal-pills">
              <button v-for="m in mealOptions" :key="m.value" class="meal-pill" :class="{ active: mealType === m.value }" @click="mealType = m.value">
                <span class="pill-icon">{{ m.icon }}</span><span>{{ m.label }}</span>
              </button>
            </div>
          </div>
          <div class="group">
            <h3 class="group-label">添加图片</h3>
            <ImageUploader ref="uploaderRef" :max-count="9" @update:urls="onImagesUpdate" />
          </div>
          <div class="group">
            <h3 class="group-label">写点什么</h3>
            <textarea v-model="content" class="textarea" placeholder="记录这一餐的故事...（最多 200 字）" maxlength="200" rows="3"></textarea>
            <div class="char-count">{{ content.length }}/200</div>
          </div>
          <div class="record-actions">
            <button class="btn-secondary" :disabled="submitting" @click="handleSave(false)">保存到记录</button>
            <button class="btn-primary" :disabled="submitting" @click="handleSave(true)">发布到社区</button>
          </div>
        </div>
      </div>
    </section>

    <section v-if="todayPosts.length" class="today-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">今日记录</h2>
          <span class="section-count">{{ todayPosts.length }} 条</span>
        </div>
        <div class="post-grid">
          <PostCard v-for="post in todayPosts" :key="post._id" :post="post" />
        </div>
      </div>
    </section>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { postApi, userApi } from '../api'
import { useUserStore } from '../stores/user'
import ImageUploader from '../components/ImageUploader.vue'
import PostCard from '../components/PostCard.vue'

const userStore = useUserStore()
const mealOptions = [
  { value: 'breakfast', label: '早餐', icon: '🌅' }, { value: 'lunch', label: '午餐', icon: '☀️' },
  { value: 'dinner', label: '晚餐', icon: '🌙' }, { value: 'snack', label: '加餐', icon: '🍰' }
]
const mealType = ref('lunch'), content = ref(''), imageUrls = ref([]), submitting = ref(false)
const todayPosts = ref([]), uploaderRef = ref(null), toast = ref('')

function showToast(m) { toast.value = m; setTimeout(() => toast.value = '', 2000) }
function onImagesUpdate(u) { imageUrls.value = u }

async function handleSave(isPublic) {
  if (!content.value && imageUrls.value.length === 0) return showToast('请添加图片或文字')
  submitting.value = true
  try {
    const res = await postApi.create({ mealType: mealType.value, content: content.value, images: imageUrls.value, isPublic })
    if (res.code === 0) { showToast(isPublic ? '已发布到社区' : '已保存到记录'); content.value = ''; imageUrls.value = []; uploaderRef.value?.reset(); loadTodayPosts() }
    else showToast(res.message || '保存失败')
  } catch { showToast('保存失败，请重试') }
  finally { submitting.value = false }
}

async function loadTodayPosts() {
  try {
    const res = await userApi.getMyPosts(userStore.userId, { page: 1, pageSize: 50 })
    if (res.code === 0) { const t = new Date(); t.setHours(0,0,0,0); todayPosts.value = res.data.posts.filter(p => new Date(p.createdAt) >= t) }
  } catch {}
}

onMounted(() => {
  const h = new Date().getHours()
  if (h < 10) mealType.value = 'breakfast'; else if (h < 14) mealType.value = 'lunch'; else if (h < 17) mealType.value = 'snack'; else mealType.value = 'dinner'
  loadTodayPosts()
})
</script>

<style scoped>
.hero { padding: 64px 0 36px; }
.headline { color: var(--text); }
.hero-desc { margin-top: 12px; font-size: 17px; color: var(--text-secondary); line-height: 1.5; }

.record-section { padding: 0 0 44px; }
.record-card {
  padding: 28px; border-radius: var(--radius-xl);
  background: rgba(255,255,255,0.72);
  backdrop-filter: blur(48px) saturate(1.6);
  -webkit-backdrop-filter: blur(48px) saturate(1.6);
  border: 0.5px solid rgba(0,0,0,0.04);
  box-shadow:
    0 4px 20px rgba(0,0,0,0.04),
    0 1px 4px rgba(0,0,0,0.02),
    0 0.5px 0 rgba(255,255,255,0.95) inset;
}
.group { margin-bottom: 22px; }
.group-label { font-size: 14px; font-weight: 600; color: var(--text); margin-bottom: 10px; }

.meal-pills { display: flex; gap: 8px; }
.meal-pill {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 12px 6px; border-radius: var(--radius-md);
  background: rgba(255,255,255,0.55);
  border: 0.5px solid rgba(0,0,0,0.04);
  font-size: 13px; font-weight: 500; color: var(--text-secondary);
  transition: all 0.25s var(--ease);
  box-shadow: var(--shadow-xs);
}
.meal-pill:hover { background: rgba(255,255,255,0.8); color: var(--text); }
.meal-pill.active {
  background: rgba(255,255,255,0.95);
  color: var(--text);
  border-color: rgba(0,0,0,0.06);
  box-shadow: 0 2px 8px rgba(0,0,0,0.05), 0 0.5px 0 rgba(255,255,255,0.98) inset;
}
.pill-icon { font-size: 18px; }

.char-count { text-align: right; font-size: 11px; color: var(--text-tertiary); margin-top: 4px; }
.record-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 4px; }

.today-section { padding: 44px 0 72px; }
.post-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

@media (max-width: 734px) {
  .headline { font-size: 34px; }
  .hero-desc { font-size: 15px; }
  .record-card { padding: 22px 18px; }
  .meal-pills { flex-wrap: wrap; }
  .meal-pill { flex: 0 0 calc(50% - 4px); }
  .record-actions { grid-template-columns: 1fr; }
  .post-grid { grid-template-columns: 1fr; }
}
</style>
