<script setup>
import { useAuthStore } from '@/stores/auth'
import { onMounted } from 'vue'
const auth = useAuthStore()
onMounted(() => auth.seedAdminOnce?.()) // 如果没用到，可以删除
</script>

<template>
  <div class="mw-app">
    <nav class="navbar navbar-expand-lg shadow-sm mw-nav">
      <div class="container">
        <a class="navbar-brand fw-bold" href="#">MindWell</a>
        <ul class="navbar-nav ms-auto gap-3">
          <li class="nav-item"><router-link class="nav-link" to="/">Home</router-link></li>
          <li class="nav-item"><router-link class="nav-link" to="/community">Community</router-link></li>
          <li class="nav-item"><router-link class="nav-link" to="/support">Support</router-link></li>
        </ul>

        <!-- 右上角逻辑 -->
        <div class="ms-auto d-flex align-items-center gap-3">
          <!-- 如果没有注册用户 -->
          <span v-if="!auth.currentUser" class="text-white fw-bold">Welcome</span>

          <!-- 如果已经注册 -->
          <span v-else class="text-white fw-bold">
            Hello, {{ auth.currentUser.name }}
          </span>
          <router-link
            v-if="auth.currentUser"
            to="/profile"
            class="btn btn-sm btn-outline-light"
          >
            Profile
          </router-link>
        </div>
      </div>
    </nav>

    <main class="container py-4">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.mw-app { background:#fff; min-height:100vh; }
.mw-nav { background:#000; }
.mw-nav .nav-link, .mw-nav .navbar-brand { color:#fff !important; font-weight:700; }
.mw-nav .router-link-exact-active { border-bottom:2px solid #fff; }
</style>