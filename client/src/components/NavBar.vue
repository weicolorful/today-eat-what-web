<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <router-link to="/" class="brand">
        <span class="brand-icon">🍽</span>
        <span class="brand-name">今天吃啥</span>
      </router-link>

      <div class="nav-links">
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
  background: rgba(15, 12, 41, 0.3);
  backdrop-filter: blur(40px) saturate(2);
  -webkit-backdrop-filter: blur(40px) saturate(2);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.navbar-inner {
  max-width: var(--content-wide); margin: 0 auto;
  height: 100%; display: flex; align-items: center; justify-content: space-between;
  padding: 0 22px;
}

.brand {
  display: flex; align-items: center; gap: 8px;
  font-weight: 700; font-size: 17px; letter-spacing: -0.02em; color: var(--text);
}
.brand-icon { font-size: 20px; }

.nav-links { display: flex; gap: 2px; }

.nav-link {
  padding: 7px 18px; border-radius: var(--radius-pill);
  font-size: 14px; font-weight: 500; color: var(--text-secondary);
  transition: all 0.3s var(--ease);
}
.nav-link:hover { color: var(--text); background: rgba(255,255,255,0.08); }
.nav-link.active {
  color: white; background: rgba(255,255,255,0.15);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.15);
}

.nav-avatar {
  width: 32px; height: 32px; border-radius: 50%; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, var(--primary), #ff8a65);
  color: white; font-size: 14px; font-weight: 600;
  transition: transform 0.25s var(--ease-spring);
  box-shadow: 0 2px 12px var(--primary-glow);
}
.nav-avatar:hover { transform: scale(1.1); }
.nav-avatar img { width: 100%; height: 100%; object-fit: cover; }

@media (max-width: 734px) {
  .nav-link { padding: 6px 12px; font-size: 13px; }
}
</style>
