<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-brand">
        <span class="brand-emoji">🍽</span>
        <h1 class="brand-name">今天吃啥</h1>
        <p class="brand-desc">记录每一餐的美好</p>
      </div>
      <form @submit.prevent="handleLogin" class="auth-form">
        <div class="field"><label>用户名</label><input v-model="username" type="text" class="input" placeholder="请输入用户名" autocomplete="username" /></div>
        <div class="field"><label>密码</label><input v-model="password" type="password" class="input" placeholder="请输入密码" autocomplete="current-password" /></div>
        <button type="submit" class="btn-primary btn-full" :disabled="loading">{{ loading ? '登录中...' : '登录' }}</button>
      </form>
      <p class="auth-footer">还没有账号？<router-link to="/register">立即注册</router-link></p>
    </div>
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { authApi } from '../api'
import { useUserStore } from '../stores/user'

const router = useRouter(), route = useRoute(), userStore = useUserStore()
const username = ref(''), password = ref(''), loading = ref(false), toast = ref('')
function showToast(m) { toast.value = m; setTimeout(() => toast.value = '', 2000) }

async function handleLogin() {
  if (!username.value || !password.value) return showToast('请输入用户名和密码')
  loading.value = true
  try {
    const res = await authApi.login({ username: username.value, password: password.value })
    if (res.code === 0) { userStore.setAuth(res.data.token, res.data.userInfo); router.replace(route.query.redirect || '/') }
    else showToast(res.message || '登录失败')
  } catch (e) { showToast(e.message || '登录失败') }
  finally { loading.value = false }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px;
}
.auth-card {
  width: 100%; max-width: 380px; padding: 44px 36px;
  background: rgba(255,255,255,0.78);
  backdrop-filter: blur(60px) saturate(1.8);
  -webkit-backdrop-filter: blur(60px) saturate(1.8);
  border: 0.5px solid rgba(0,0,0,0.04);
  border-radius: var(--radius-xl);
  box-shadow:
    0 8px 40px rgba(0,0,0,0.06),
    0 2px 10px rgba(0,0,0,0.03),
    0 0.5px 0 rgba(255,255,255,0.95) inset;
}
.auth-brand { text-align: center; margin-bottom: 32px; }
.brand-emoji { font-size: 40px; display: block; margin-bottom: 8px; }
.brand-name { font-size: 24px; font-weight: 700; letter-spacing: -0.02em; color: var(--text); }
.brand-desc { font-size: 14px; color: var(--text-secondary); margin-top: 4px; }
.auth-form { display: flex; flex-direction: column; gap: 16px; }
.field { display: flex; flex-direction: column; gap: 5px; }
.field label { font-size: 12px; font-weight: 500; color: var(--text-secondary); }
.btn-full { width: 100%; margin-top: 4px; }
.auth-footer { text-align: center; margin-top: 22px; font-size: 13px; color: var(--text-secondary); }
.auth-footer a { color: var(--primary); font-weight: 500; }
@media (max-width: 480px) { .auth-card { padding: 32px 22px; } }
</style>
