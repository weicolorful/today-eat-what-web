<template>
  <div class="page">
    <header class="detail-bar">
      <button class="bar-btn" @click="goBack">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        返回
      </button>
      <span class="bar-title">动态详情</span>
      <button v-if="isOwner" class="bar-btn del" @click="handleDelete">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </button>
      <div v-else style="width:36px"></div>
    </header>

    <div v-if="loading" class="loading-spinner" style="padding-top:120px"><div class="spinner-dot"></div><div class="spinner-dot"></div><div class="spinner-dot"></div></div>

    <template v-else-if="post">
      <div class="detail-container container">
        <div class="author-row">
          <div class="avatar" :style="avatarStyle">
            <img v-if="post.userAvatar" :src="post.userAvatar" alt="" />
            <span v-else>{{ initial }}</span>
          </div>
          <div class="author-info">
            <span class="author-name">{{ post.userNickName || '匿名用户' }}</span>
            <time class="post-time">{{ formatTime(post.createdAt) }}</time>
          </div>
          <span class="meal-tag" :class="`tag-${post.mealType}`">{{ mealLabel }}</span>
        </div>

        <p v-if="post.content" class="post-text">{{ post.content }}</p>

        <div v-if="post.images?.length" class="gallery" :class="galleryClass">
          <div v-for="(img, idx) in post.images" :key="idx" class="gallery-item" @click="previewIdx = idx">
            <img :src="img" alt="" loading="lazy" />
          </div>
        </div>

        <div class="action-row">
          <button class="like-action" :class="{ liked: post.isLiked }" @click="handleLike">
            <svg v-if="post.isLiked" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            <span>{{ post.isLiked ? '已赞' : '点赞' }}</span>
            <span class="like-num">{{ post.likeCount || 0 }}</span>
          </button>
          <span class="vis-label">{{ post.isPublic ? '公开' : '仅自己可见' }}</span>
        </div>
      </div>
    </template>

    <div v-else class="empty-state" style="padding-top:120px"><div class="empty-icon">😕</div><p>动态不存在或已被删除</p></div>

    <Teleport to="body">
      <div v-if="previewIdx >= 0 && post" class="preview-overlay" @click="previewIdx = -1">
        <button class="preview-close" @click="previewIdx = -1"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
        <img :src="post.images[previewIdx]" alt="" @click.stop />
        <div v-if="post.images.length > 1" class="preview-nav" @click.stop>
          <button :disabled="previewIdx === 0" @click="previewIdx--"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>
          <span>{{ previewIdx + 1 }} / {{ post.images.length }}</span>
          <button :disabled="previewIdx === post.images.length - 1" @click="previewIdx++"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>
        </div>
      </div>
    </Teleport>
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { postApi } from '../api'
import { useUserStore } from '../stores/user'

const route = useRoute(), router = useRouter(), userStore = useUserStore()
const post = ref(null), loading = ref(true), previewIdx = ref(-1), toast = ref('')
const mealMap = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '加餐' }
const mealLabel = computed(() => post.value ? mealMap[post.value.mealType] || '' : '')
const isOwner = computed(() => post.value && userStore.userId === post.value.userId)
const initial = computed(() => (post.value?.userNickName || '匿').charAt(0))
const avatarStyle = computed(() => {
  if (post.value?.userAvatar) return {}
  const grays = ['#c7c7cc','#d1d1d6','#e5e5ea','#aeaeb2','#b0b0b5','#c0c0c5']
  const i = (post.value?.userId||'').charCodeAt(0)||0
  return { background: grays[i%grays.length], color: '#636366' }
})
const galleryClass = computed(() => {
  const n = post.value?.images?.length || 0
  if (n === 1) return 'g-1'; if (n === 2) return 'g-2'; if (n === 4) return 'g-2x2'; return 'g-3'
})

function showToast(m) { toast.value = m; setTimeout(() => toast.value = '', 2000) }
function formatTime(d) { const dt = new Date(d), p = n => String(n).padStart(2,'0'); return `${dt.getFullYear()}年${dt.getMonth()+1}月${dt.getDate()}日 ${p(dt.getHours())}:${p(dt.getMinutes())}` }
function goBack() { window.history.length > 1 ? router.back() : router.push('/') }

async function loadDetail() {
  try { const r = await postApi.getDetail(route.params.id); if (r.code === 0) post.value = r.data } catch {} finally { loading.value = false }
}
async function handleLike() {
  try { const r = await postApi.like(post.value._id); if (r.code === 0) { post.value.isLiked = r.data.isLiked; post.value.likeCount = r.data.likeCount } }
  catch { showToast('请先登录') }
}
async function handleDelete() {
  if (!confirm('确定要删除这条动态吗？')) return
  try { const r = await postApi.delete(post.value._id); if (r.code === 0) { showToast('已删除'); setTimeout(goBack, 800) } }
  catch (e) { showToast(e.message || '删除失败') }
}

onMounted(loadDetail)
</script>

<style scoped>
.detail-bar {
  position: sticky; top: var(--nav-height); z-index: 100;
  display: flex; align-items: center; justify-content: space-between; padding: 8px 20px;
  background: rgba(245,245,247,0.6);
  backdrop-filter: blur(48px) saturate(1.6);
  -webkit-backdrop-filter: blur(48px) saturate(1.6);
  border-bottom: 0.5px solid rgba(0,0,0,0.04);
}
.bar-btn { display: flex; align-items: center; gap: 3px; font-size: 14px; font-weight: 500; color: var(--primary); padding: 5px 2px; }
.bar-btn.del { color: var(--accent-red); }
.bar-title { font-size: 15px; font-weight: 600; color: var(--text); }

.detail-container { max-width: 640px; padding-top: 28px; padding-bottom: 72px; }

.author-row { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.avatar {
  width: 44px; height: 44px; border-radius: 50%; overflow: hidden;
  display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 600; flex-shrink: 0;
  border: 0.5px solid rgba(0,0,0,0.06);
}
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.author-info { flex: 1; }
.author-name { font-size: 16px; font-weight: 600; color: var(--text); }
.post-time { font-size: 12px; color: var(--text-tertiary); display: block; margin-top: 2px; }

.post-text { font-size: 16px; line-height: 1.6; color: var(--text); margin-bottom: 20px; word-break: break-word; }

.gallery { display: grid; gap: 4px; border-radius: var(--radius-lg); overflow: hidden; margin-bottom: 20px; }
.g-1 { grid-template-columns: 1fr; }
.g-1 .gallery-item { aspect-ratio: 16/10; }
.g-2 { grid-template-columns: 1fr 1fr; }
.g-2x2 { grid-template-columns: 1fr 1fr; }
.g-3 { grid-template-columns: 1fr 1fr 1fr; }
.gallery-item { aspect-ratio: 1; overflow: hidden; cursor: pointer; background: #f0f0f2; border-radius: var(--radius-sm); }
.gallery-item img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s var(--ease); }
.gallery-item:hover img { transform: scale(1.04); }

.action-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-top: 0.5px solid rgba(0,0,0,0.06); }
.like-action {
  display: flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: var(--radius-pill);
  font-size: 14px; color: var(--text-secondary); transition: all 0.2s var(--ease);
}
.like-action:hover { background: rgba(0,0,0,0.04); color: var(--accent-red); }
.like-action.liked { color: var(--accent-red); }
.like-num { font-size: 13px; }
.vis-label { font-size: 12px; color: var(--text-tertiary); }

.preview-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 3000;
  display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;
  backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
}
.preview-overlay img { max-width: 88vw; max-height: 78vh; object-fit: contain; border-radius: var(--radius-sm); cursor: default; }
.preview-close { position: absolute; top: 18px; right: 18px; color: white; padding: 8px; opacity: 0.5; transition: opacity 0.2s; }
.preview-close:hover { opacity: 1; }
.preview-nav {
  display: flex; align-items: center; gap: 16px; margin-top: 18px; color: white; font-size: 13px;
}
.preview-nav button {
  width: 36px; height: 36px; border-radius: 50%;
  background: rgba(255,255,255,0.12);
  backdrop-filter: blur(12px);
  color: white; display: flex; align-items: center; justify-content: center; transition: background 0.2s;
  border: 0.5px solid rgba(255,255,255,0.15);
}
.preview-nav button:hover:not(:disabled) { background: rgba(255,255,255,0.25); }
.preview-nav button:disabled { opacity: 0.15; cursor: not-allowed; }
</style>
