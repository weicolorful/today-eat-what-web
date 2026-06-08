import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '../api'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))

  const isLoggedIn = computed(() => !!token.value)
  const userId = computed(() => userInfo.value?._id || '')
  const nickname = computed(() => userInfo.value?.nickname || userInfo.value?.username || '')
  const avatarUrl = computed(() => userInfo.value?.avatarUrl || '')

  function setAuth(tokenVal, user) {
    token.value = tokenVal
    userInfo.value = user
    localStorage.setItem('token', tokenVal)
    localStorage.setItem('userInfo', JSON.stringify(user))
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  async function refreshProfile() {
    try {
      const res = await authApi.me()
      if (res.code === 0) {
        userInfo.value = { ...userInfo.value, ...res.data }
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      }
    } catch (e) {
      console.error('刷新用户信息失败', e)
    }
  }

  return { token, userInfo, isLoggedIn, userId, nickname, avatarUrl, setAuth, logout, refreshProfile }
})
