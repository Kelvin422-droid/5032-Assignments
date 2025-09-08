<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()
const navOpen = ref(false)

function doLogout () {
  auth.logout()
  router.push('/')           
  navOpen.value = false      
}
function closeNav () { navOpen.value = false }
</script>

<template>
  <div class="mw-app">
    
    <nav class="navbar navbar-expand-md shadow-sm mw-nav">
      <div class="container">
        <a class="navbar-brand fw-bold" href="#">MindWell</a>

       
        <button class="navbar-toggler d-md-none" type="button" @click="navOpen = !navOpen" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>

       
        <ul class="navbar-nav ms-auto gap-3 d-none d-md-flex">
          <li class="nav-item">
            <router-link @click="closeNav" class="nav-link" to="/">Home</router-link>
          </li>
          <li class="nav-item">
            <router-link @click="closeNav" class="nav-link" to="/community">Community</router-link>
          </li>
          <li class="nav-item">
            <router-link @click="closeNav" class="nav-link" to="/support">Support</router-link>
          </li>
          <li class="nav-item">
    <router-link @click="closeNav" class="nav-link" :to="{ name: 'FireLogin' }">
      Firebase Login
      <li class="nav-item">
  <router-link @click="closeNav" class="nav-link" :to="{ name: 'FireRegister' }">
    Register</router-link>
</li>
    </router-link>
  </li>
        </ul>

        
        <div class="ms-auto d-none d-md-flex align-items-center gap-3">
          <template v-if="!auth.currentUser">
            <router-link
              class="btn btn-sm btn-outline-light"
              :to="{ path: '/auth/login', query: { redirect: '/' } }"
            >Login</router-link>
          </template>
          <template v-else>
            <span class="text-white fw-bold">Hello, {{ auth.currentUser.name }}</span>
            <router-link to="/profile" class="btn btn-sm btn-outline-light">Profile</router-link>
            <button class="btn btn-sm btn-outline-danger" @click="doLogout">Logout</button>
          </template>
        </div>
      </div>
    </nav>

   
    <div class="mw-collapsed d-md-none" v-show="navOpen">
      <div class="container py-3">
        <ul class="navbar-nav gap-2">
          <li class="nav-item"><router-link @click="closeNav" class="nav-link" to="/">Home</router-link></li>
          <li class="nav-item"><router-link @click="closeNav" class="nav-link" to="/community">Community</router-link></li>
          <li class="nav-item"><router-link @click="closeNav" class="nav-link" to="/support">Support</router-link></li>
          <li class="nav-item">
    <router-link @click="closeNav" class="nav-link" :to="{ name: 'FireLogin' }">
      Firebase Login
    </router-link>
  </li>
  <li class="nav-item">
  <router-link @click="closeNav" class="nav-link" :to="{ name: 'FireRegister' }">Register</router-link>
</li>

        </ul>
        <div class="mt-3 d-flex gap-2">
          <template v-if="!auth.currentUser">
            <router-link
              class="btn btn-outline-dark w-100"
              :to="{ path: '/auth/login', query: { redirect: '/' } }"
              @click="closeNav"
            >Login</router-link>
          </template>
          <template v-else>
            <router-link class="btn btn-outline-dark w-50" to="/profile" @click="closeNav">Profile</router-link>
            <button class="btn btn-outline-danger w-50" @click="doLogout">Logout</button>
          </template>
        </div>
      </div>
    </div>

    
    <main class="container py-4 flex-grow-1">
      <router-view />
    </main>
  </div>
</template>

<style scoped>

.mw-app { background:#fff; min-height:100vh; display:flex; flex-direction:column; }


.mw-nav { background:#000; }
.mw-nav .nav-link, .mw-nav .navbar-brand { color:#fff !important; font-weight:700; }
.mw-nav .router-link-exact-active { border-bottom:2px solid #fff; }


.navbar-toggler { border:1px solid #fff; color:#fff; }
.navbar-toggler-icon {
  display:inline-block; width:1.5rem; height:1.5rem; background:#fff;
  mask: url('data:image/svg+xml;utf8,<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path stroke="black" stroke-width="2" d="M2 4h12M2 8h12M2 12h12"/></svg>') no-repeat center / contain;
}


.mw-collapsed { background:#000; color:#fff; border-bottom:1px solid rgba(255,255,255,.1); }
.mw-collapsed .nav-link { color:#fff !important; }


@media (min-width:1400px) {
  .container { max-width: 1320px; }
}
</style>

