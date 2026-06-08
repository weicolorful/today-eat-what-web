<template>
  <div id="app-root">
    <NavBar v-if="showNav" />
    <main class="page">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from './components/NavBar.vue'

const route = useRoute()
const hideNavRoutes = ['Login', 'Register']
const showNav = computed(() => !hideNavRoutes.includes(route.name))
</script>

<style scoped>
#app-root { min-height: 100vh; }
.page-enter-active, .page-leave-active { transition: opacity 0.3s ease, transform 0.3s var(--ease-out); }
.page-enter-from { opacity: 0; transform: translateY(12px) scale(0.99); }
.page-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
