<template>
  <div class="page">
    <section class="hero">
      <div class="container">
        <h1 class="headline">社区广场</h1>
        <p class="hero-desc">看看大家今天都吃了什么</p>
      </div>
    </section>

    <div class="sort-bar">
      <div class="container">
        <div class="sort-tabs">
          <div class="sort-pill">
            <button class="sort-tab" :class="{ active: sortMode === 'latest' }" @click="changeSort('latest')">最新</button>
            <button class="sort-tab" :class="{ active: sortMode === 'hot' }" @click="changeSort('hot')">最热</button>
          </div>
          <span class="sort-hint">仅展示今日动态</span>
        </div>
      </div>
    </div>

    <section class="posts-section">
      <div class="container">
        <div v-if="loading && posts.length === 0" class="loading-spinner"><div class="spinner-dot"></div><div class="spinner-dot"></div><div class="spinner-dot"></div></div>
        <template v-else>
          <div class="post-grid">
            <PostCard v-for="post in posts" :key="post._id" :post="post" />
          </div>
          <div v-if="!loading && posts.length === 0" class="empty-state">
            <div class="empty-icon">🍽</div><p>今天还没有人发布动态</p><p class="empty-hint">去首页发布第一条吧</p>
          </div>
          <div v-if="loading && posts.length > 0" class="loading-spinner"><div class="spinner-dot"></div><div class="spinner-dot"></div><div class="spinner-dot"></div></div>
        </template>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { communityApi } from '../api'
import PostCard from '../components/PostCard.vue'

const posts = ref([]), sortMode = ref('latest'), loading = ref(false), page = ref(1), hasMore = ref(true)

async function loadPosts(reset = false) {
  if (loading.value || (!reset && !hasMore.value)) return
  if (reset) { page.value = 1; posts.value = []; hasMore.value = true }
  loading.value = true
  try {
    const res = await communityApi.getList({ sort: sortMode.value, page: page.value, pageSize: 20 })
    if (res.code === 0) {
      if (reset) posts.value = res.data.posts; else posts.value.push(...res.data.posts)
      hasMore.value = posts.value.length < res.data.total; page.value++
    }
  } catch {} finally { loading.value = false }
}

function changeSort(m) { if (sortMode.value === m) return; sortMode.value = m; loadPosts(true) }

function handleScroll() {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 400 && hasMore.value && !loading.value) loadPosts()
}

onMounted(() => { loadPosts(true); window.addEventListener('scroll', handleScroll, { passive: true }) })
onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped>
.hero { padding: 56px 0 24px; }
.hero-desc { margin-top: 8px; font-size: 17px; color: var(--text-secondary); }

.sort-bar {
  position: sticky; top: var(--nav-height); z-index: 100; padding: 10px 0;
  background: rgba(245,245,247,0.6);
  backdrop-filter: blur(48px) saturate(1.6);
  -webkit-backdrop-filter: blur(48px) saturate(1.6);
  border-bottom: 0.5px solid rgba(0,0,0,0.04);
}
.sort-tabs { display: flex; align-items: center; }
.sort-pill {
  display: flex; gap: 1px; padding: 3px;
  background: rgba(0,0,0,0.04);
  border-radius: var(--radius-pill);
}
.sort-tab {
  padding: 5px 16px; border-radius: var(--radius-pill);
  font-size: 13px; font-weight: 500; color: var(--text-secondary); transition: all 0.25s var(--ease);
}
.sort-tab:hover { color: var(--text); }
.sort-tab.active {
  background: rgba(255,255,255,0.95);
  color: var(--text);
  box-shadow: 0 1px 4px rgba(0,0,0,0.06), 0 0.5px 0 rgba(255,255,255,0.95) inset;
}
.sort-hint { margin-left: auto; font-size: 12px; color: var(--text-tertiary); }

.posts-section { padding: 20px 0 72px; }
.post-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

@media (max-width: 734px) {
  .headline { font-size: 30px; }
  .hero-desc { font-size: 15px; }
  .post-grid { grid-template-columns: 1fr; }
}
</style>
