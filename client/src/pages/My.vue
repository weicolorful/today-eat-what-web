<template>
  <div class="page">
    <section class="profile-hero">
      <div class="container">
        <div class="profile-top">
          <div class="profile-avatar">
            <img v-if="userStore.avatarUrl" :src="userStore.avatarUrl" alt="" />
            <span v-else class="avatar-letter">{{ letter }}</span>
          </div>
          <div class="profile-info">
            <h1 class="profile-name">{{ userStore.nickname }}</h1>
            <p class="profile-handle">@{{ userStore.userInfo?.username }}</p>
          </div>
          <button class="btn-secondary edit-btn" @click="showEdit = true">编辑资料</button>
        </div>
        <div class="stats-grid">
          <div class="stat-card" v-for="s in statItems" :key="s.key">
            <span class="stat-value">{{ stats[s.key] }}</span>
            <span class="stat-label">{{ s.label }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="posts-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">我的动态</h2>
          <span class="section-count" v-if="totalPosts">{{ totalPosts }} 条</span>
        </div>
        <div v-if="loading && myPosts.length === 0" class="loading-spinner"><div class="spinner-dot"></div><div class="spinner-dot"></div><div class="spinner-dot"></div></div>
        <template v-else>
          <div class="post-grid">
            <PostCard v-for="post in myPosts" :key="post._id" :post="post" />
          </div>
          <div v-if="!loading && myPosts.length === 0" class="empty-state">
            <div class="empty-icon">📝</div><p>还没有记录过饮食</p><p class="empty-hint">去首页开始第一条记录吧</p>
          </div>
          <div v-if="hasMore && myPosts.length > 0" class="load-more-wrap">
            <button class="btn-secondary" @click="loadMyPosts" :disabled="loading">{{ loading ? '加载中...' : '加载更多' }}</button>
          </div>
        </template>
      </div>
    </section>

    <section class="logout-section"><div class="container"><button class="logout-btn" @click="handleLogout">退出登录</button></div></section>

    <Teleport to="body">
      <div v-if="showEdit" class="modal-backdrop" @click.self="showEdit = false">
        <div class="modal-card">
          <h3 class="modal-title">编辑资料</h3>
          <div class="modal-field"><label>昵称</label><input v-model="editNick" type="text" class="input" placeholder="输入新昵称" /></div>
          <div class="modal-field"><label>头像 URL</label><input v-model="editAvatar" type="text" class="input" placeholder="输入头像图片链接" /></div>
          <div class="modal-actions">
            <button class="btn-secondary" @click="showEdit = false">取消</button>
            <button class="btn-primary" :disabled="saving" @click="saveProfile">{{ saving ? '保存中...' : '保存' }}</button>
          </div>
        </div>
      </div>
    </Teleport>
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { userApi } from '../api'
import { useUserStore } from '../stores/user'
import PostCard from '../components/PostCard.vue'

const router = useRouter(), userStore = useUserStore()
const stats = ref({ totalPosts: 0, publicPosts: 0, recordDays: 0, totalLikes: 0 })
const statItems = [
  { key: 'totalPosts', label: '作品' }, { key: 'publicPosts', label: '公开' },
  { key: 'recordDays', label: '记录天数' }, { key: 'totalLikes', label: '获赞' }
]
const myPosts = ref([]), loading = ref(false), page = ref(1), totalPosts = ref(0), hasMore = ref(true), toast = ref('')
const showEdit = ref(false), editNick = ref(userStore.nickname), editAvatar = ref(userStore.avatarUrl), saving = ref(false)
const letter = computed(() => (userStore.nickname || '我').charAt(0))

function showToast(m) { toast.value = m; setTimeout(() => toast.value = '', 2000) }

async function loadUserInfo() {
  try { const r = await userApi.getInfo(userStore.userId); if (r.code === 0) stats.value = r.data.stats || stats.value } catch {}
}

async function loadMyPosts() {
  if (loading.value) return; loading.value = true
  try {
    const r = await userApi.getMyPosts(userStore.userId, { page: page.value, pageSize: 20 })
    if (r.code === 0) {
      if (page.value === 1) myPosts.value = r.data.posts; else myPosts.value.push(...r.data.posts)
      totalPosts.value = r.data.total; hasMore.value = myPosts.value.length < r.data.total; page.value++
    }
  } catch {} finally { loading.value = false }
}

async function saveProfile() {
  saving.value = true
  try {
    const r = await userApi.updateProfile({ nickname: editNick.value, avatarUrl: editAvatar.value })
    if (r.code === 0) { userStore.setAuth(userStore.token, { ...userStore.userInfo, ...r.data }); showEdit.value = false; showToast('资料已更新'); loadUserInfo() }
  } catch (e) { showToast(e.message || '保存失败') }
  finally { saving.value = false }
}

function handleLogout() { userStore.logout(); router.replace('/login') }

onMounted(() => { loadUserInfo(); loadMyPosts() })
</script>

<style scoped>
.profile-hero { padding: 56px 0 32px; }
.profile-top { display: flex; align-items: center; gap: 18px; }
.profile-avatar {
  width: 64px; height: 64px; border-radius: 50%; overflow: hidden; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: #e5e5ea;
  border: 0.5px solid rgba(0,0,0,0.06);
}
.profile-avatar img { width: 100%; height: 100%; object-fit: cover; }
.avatar-letter { font-size: 24px; font-weight: 600; color: #8e8e93; }
.profile-info { flex: 1; }
.profile-name { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; color: var(--text); }
.profile-handle { font-size: 14px; color: var(--text-secondary); margin-top: 2px; }
.edit-btn { padding: 8px 20px; font-size: 13px; }

.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 24px; }
.stat-card {
  text-align: center; padding: 18px 6px;
  background: rgba(255,255,255,0.65);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 0.5px solid rgba(0,0,0,0.04);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xs), 0 0.5px 0 rgba(255,255,255,0.9) inset;
  transition: all 0.25s var(--ease);
}
.stat-card:hover { background: rgba(255,255,255,0.82); box-shadow: var(--shadow-sm), 0 0.5px 0 rgba(255,255,255,0.95) inset; }
.stat-value { display: block; font-size: 26px; font-weight: 700; color: var(--text); }
.stat-label { display: block; font-size: 12px; color: var(--text-secondary); margin-top: 3px; }

.posts-section { padding: 40px 0 40px; }
.post-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.load-more-wrap { display: flex; justify-content: center; padding: 28px 0; }

.logout-section { padding: 0 0 72px; }
.logout-btn {
  width: 100%; padding: 13px; font-size: 14px; font-weight: 500;
  background: rgba(255,255,255,0.55);
  border: 0.5px solid rgba(0,0,0,0.04);
  border-radius: var(--radius-md);
  color: var(--accent-red);
  transition: all 0.2s var(--ease);
  box-shadow: var(--shadow-xs);
}
.logout-btn:hover { background: rgba(255,255,255,0.8); }

.modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.1);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  display: flex; align-items: center; justify-content: center; z-index: 2000; padding: 20px;
  animation: fadeIn 0.2s ease;
}
.modal-card {
  padding: 28px; width: 100%; max-width: 380px;
  background: rgba(255,255,255,0.88);
  backdrop-filter: blur(60px) saturate(1.8);
  -webkit-backdrop-filter: blur(60px) saturate(1.8);
  border: 0.5px solid rgba(0,0,0,0.04);
  border-radius: var(--radius-xl);
  box-shadow:
    0 16px 48px rgba(0,0,0,0.08),
    0 4px 16px rgba(0,0,0,0.04),
    0 0.5px 0 rgba(255,255,255,0.98) inset;
  animation: slideUp 0.35s var(--ease-out);
}
.modal-title { font-size: 19px; font-weight: 600; color: var(--text); margin-bottom: 20px; }
.modal-field { margin-bottom: 14px; }
.modal-field label { display: block; font-size: 12px; font-weight: 500; color: var(--text-secondary); margin-bottom: 5px; }
.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 20px; }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { opacity: 0; transform: translateY(16px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }

@media (max-width: 734px) {
  .profile-name { font-size: 20px; }
  .stat-value { font-size: 20px; }
  .post-grid { grid-template-columns: 1fr; }
}
</style>
