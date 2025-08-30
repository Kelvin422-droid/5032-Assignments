<!-- src/pages/Login.vue -->
<template>
  <div class="container py-4">
    <h2 class="mb-3">Login</h2>
    <div class="mb-2">
      <label class="form-label">Name</label>
      <input v-model="name" class="form-control" />
    </div>
    <div class="mb-3">
      <label class="form-label">Password</label>
      <input v-model="pwd" type="password" class="form-control" />
    </div>
    <button class="btn btn-dark" @click="doLogin">Login</button>
    <div v-if="err" class="text-danger mt-2">{{ err }}</div>

    <div class="border rounded p-3 mt-4">
      No account? <router-link to="/auth/register">Register</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()
const name = ref('')
const pwd = ref('')
const err = ref('')

function doLogin() {
  err.value = ''
  try {
    auth.login(name.value.trim(), pwd.value)
    router.push('/profile')
  } catch (e) {
    err.value = e.message || 'Login failed'
  }
}
</script>

