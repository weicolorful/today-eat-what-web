<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <router-link to="/" class="brand">
        <span class="brand-icon">🍽</span>
        <span class="brand-name">今天吃啥</span>
      </router-link>

      <div class="nav-pill">
        <router-link to="/" class="nav-link" :class="{ active: tab === 'Index' }">记录</router-link>
        <router-link to="/community" class="nav-link" :class="{ active: tab === 'Community' }">社区</router-link>
        <router-link to="/my" class="nav-link" :class="{ active: tab === 'My' }">我的</router-link>
      </div>

      <div class="nav-actions">
        <template v-if="userStore.isLoggedIn">
          <router-link to="/my" class="nav-avatar">
            <img v-if="userStore.avatarUrl" :src="userStore.avatarUrl" alt="" />
            <span v-else>{{ letter }}</span>
          </router-link>
        </template>
        <template v-else>
          <router-link to="/login" class="btn-text">登录</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const userStore = useUserStore()
const tab = computed(() => route.name)
const letter = computed(() => (userStore.nickname || '我').charAt(0))
</script>

<style scoped>
.navbar {
  position: fixed; top: 0; left: 0; right: 0;
  height: var(--nav-height); z-index: 1000;
  background: rgba(250, 250, 252, 0.72);
  backdrop-filter: blur(60px) saturate(1.8);
  -webkit-backdrop-filter: blur(60px) saturate(1.8);
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.06);
}

.navbar-inner {
  max-width: var(--content-wide); margin: 0 auto;
  height: 100%; display: flex; align-items: center; justify-content: space-between;
  padding: 0 20px;
}

.brand {
  display: flex; align-items: center; gap: 7px;
  font-weight: 600; font-size: 16px; letter-spacing: -0.02em; color: var(--text);
}
.brand-icon { font-size: 18px; }

.nav-pill {
  display: flex; gap: 1px; padding: 3px;
  background: rgba(0,0,0,0.04);
  border-radius: var(--radius-pill);
}

.nav-link {
  padding: 5px 16px; border-radius: var(--radius-pill);
  font-size: 13px; font-weight: 500; color: var(--text-secondary);
  transition: all 0.25s var(--ease);
}
.nav-link:hover { color: var(--text); }
.nav-link.active {
  color: var(--text);
  background: rgba(255,255,255,0.95);
  box-shadow: 0 1px 4px rgba(0,0,0,0.06), 0 0.5px 0 rgba(255,255,255,0.9) inset;
}

.nav-avatar {
  width: 30px; height: 30px; border-radius: 50%; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: #e5e5ea;
  color: var(--text-secondary); font-size: 13px; font-weight: 600;
  transition: transform 0.25s var(--ease-spring);
  border: 0.5px solid rgba(0,0,0,0.06);
}
.nav-avatar:hover { transform: scale(1.08); }
.nav-avatar img { width: 100%; height: 100%; object-fit: cover; }

@media (max-width: 734px) {
  .nav-link { padding: 5px 11px; font-size: 12px; }
}
</style>
