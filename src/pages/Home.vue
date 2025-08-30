<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

function onStartNow () {
  if (auth.isLoggedIn) {
    router.push('/profile') 
  } else {
    router.push({ path: '/auth/login', query: { redirect: '/' } })
  }
}
</script>

<template>
  <section class="container py-5">
    <div class="text-center">
      <h1 class="mb-3">Welcome</h1>
      <p class="text-muted mb-4">Click Start Now to continue</p>
      <button class="btn btn-dark btn-lg" @click="onStartNow">Start Now</button>
    </div>

    
  </section>
</template>

