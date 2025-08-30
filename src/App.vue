<script setup>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

function doLogout() {
  auth.logout()
  router.push('/')   
}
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

        <div class="ms-auto d-flex align-items-center gap-3">
          <template v-if="!auth.currentUser">
            <span class="text-white fw-bold">Welcome</span>
        
            <router-link
              class="btn btn-sm btn-outline-light"
              :to="{ path: '/auth/login', query: { redirect: '/' } }"
            >
              Login
            </router-link>
          </template>

          <template v-else>
            <span class="text-white fw-bold">Hello, {{ auth.currentUser.name }}</span>
            <router-link to="/profile" class="btn btn-sm btn-outline-light">Profile</router-link>
            <button class="btn btn-sm btn-outline-danger" @click="doLogout">Logout</button>
          </template>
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
