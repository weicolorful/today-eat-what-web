<template>
  <article class="post-card" @click="$router.push(`/post/${post._id}`)">
    <header class="post-header">
      <div class="avatar" :style="avatarStyle">
        <img v-if="post.userAvatar" :src="post.userAvatar" alt="" />
        <span v-else>{{ initial }}</span>
      </div>
      <div class="header-info">
        <span class="author-name">{{ post.userNickName || '匿名用户' }}</span>
        <time class="post-time">{{ formatTime(post.createdAt) }}</time>
      </div>
      <span class="meal-tag" :class="`tag-${post.mealType}`">{{ mealLabel }}</span>
    </header>

    <p v-if="post.content" class="post-text">{{ post.content }}</p>

    <div v-if="hasImages" class="post-images" :class="gridClass">
      <div v-for="(img, idx) in displayImages" :key="idx" class="img-cell" @click.stop>
        <img :src="img" alt="" loading="lazy" />
      </div>
    </div>

    <footer class="post-footer">
      <button class="like-btn" :class="{ liked: post.isLiked }" @click.stop="handleLike">
        <svg v-if="post.isLiked" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        <span>{{ post.likeCount || 0 }}</span>
      </button>
      <span class="vis-label">{{ post.isPublic ? '公开' : '仅自己' }}</span>
    </footer>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { postApi } from '../api'

const props = defineProps({ post: { type: Object, required: true } })

const mealMap = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '加餐' }
const mealLabel = computed(() => mealMap[props.post.mealType] || '')
const initial = computed(() => (props.post.userNickName || '匿').charAt(0))
const hasImages = computed(() => props.post.images?.length > 0)
const displayImages = computed(() => props.post.images.slice(0, 9))
const gridClass = computed(() => {
  const n = displayImages.value.length
  if (n === 1) return 'grid-1'
  if (n === 2) return 'grid-2'
  if (n === 4) return 'grid-2x2'
  return 'grid-3'
})

const avatarStyle = computed(() => {
  if (props.post.userAvatar) return {}
  const grays = ['#c7c7cc','#d1d1d6','#e5e5ea','#aeaeb2','#b0b0b5','#c0c0c5']
  const c = (props.post.userId||'').charCodeAt(0)||0
  return { background: grays[c%grays.length], color: '#636366' }
})

function formatTime(d) {
  const diff = Date.now() - new Date(d).getTime()
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff/60000)} 分钟前`
  if (diff < 86400000) return `${Math.floor(diff/3600000)} 小时前`
  const dt = new Date(d)
  return `${dt.getMonth()+1}月${dt.getDate()}日`
}

async function handleLike() {
  try {
    const res = await postApi.like(props.post._id)
    if (res.code === 0) {
      props.post.isLiked = res.data.isLiked
      props.post.likeCount = res.data.likeCount
    }
  } catch {}
}
</script>

<style scoped>
.post-card {
  background: rgba(255,255,255,0.7);
  backdrop-filter: blur(40px) saturate(1.5);
  -webkit-backdrop-filter: blur(40px) saturate(1.5);
  border: 0.5px solid rgba(0,0,0,0.04);
  border-radius: var(--radius-lg);
  padding: 18px 20px;
  cursor: pointer;
  transition: all 0.35s var(--ease);
  box-shadow:
    0 2px 10px rgba(0,0,0,0.04),
    0 0.5px 0 rgba(255,255,255,0.95) inset,
    0 -0.5px 0 rgba(0,0,0,0.03) inset;
}
.post-card:hover {
  background: rgba(255,255,255,0.85);
  box-shadow:
    0 8px 30px rgba(0,0,0,0.07),
    0 2px 8px rgba(0,0,0,0.03),
    0 0.5px 0 rgba(255,255,255,0.98) inset;
  transform: translateY(-2px);
}

.post-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }

.avatar {
  width: 36px; height: 36px; border-radius: 50%; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 600; flex-shrink: 0;
  border: 0.5px solid rgba(0,0,0,0.06);
}
.avatar img { width: 100%; height: 100%; object-fit: cover; }

.header-info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.author-name { font-size: 14px; font-weight: 600; color: var(--text); }
.post-time { font-size: 11px; color: var(--text-tertiary); margin-top: 1px; }

.meal-tag { flex-shrink: 0; }

.post-text { font-size: 14px; line-height: 1.55; color: var(--text); margin-bottom: 10px; word-break: break-word; }

.post-images { display: grid; gap: 3px; border-radius: var(--radius-md); overflow: hidden; margin-bottom: 10px; }
.grid-1 { grid-template-columns: 1fr; }
.grid-1 .img-cell { aspect-ratio: 16/10; }
.grid-2 { grid-template-columns: 1fr 1fr; }
.grid-2x2 { grid-template-columns: 1fr 1fr; }
.grid-3 { grid-template-columns: 1fr 1fr 1fr; }
.img-cell { position: relative; aspect-ratio: 1; overflow: hidden; background: #f0f0f2; }
.img-cell img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s var(--ease); }
.post-card:hover .img-cell img { transform: scale(1.03); }

.post-footer { display: flex; align-items: center; justify-content: space-between; }
.like-btn {
  display: flex; align-items: center; gap: 5px;
  padding: 5px 10px; border-radius: var(--radius-pill);
  font-size: 13px; color: var(--text-secondary); transition: all 0.2s var(--ease);
}
.like-btn:hover { background: rgba(0,0,0,0.04); color: var(--accent-red); }
.like-btn.liked { color: var(--accent-red); }
.vis-label { font-size: 11px; color: var(--text-tertiary); }
</style>
