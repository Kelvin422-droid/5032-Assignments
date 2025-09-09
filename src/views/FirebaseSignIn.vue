<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '@/main'
import { signInWithEmailAndPassword } from 'firebase/auth'

const router = useRouter()
const email = ref('')
const password = ref('')
const err = ref('')
const loading = ref(false)

const login = async () => {
  err.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value)) { err.value = 'Invalid email'; return }
  if (password.value.length < 8) { err.value = 'Password ≥ 8 chars'; return }

  try {
    loading.value = true
    await signInWithEmailAndPassword(auth, email.value, password.value)
    router.push('/')
  } catch (e) {
    err.value = 'Invalid email or password'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="login" class="container py-5" novalidate>
    <h2 class="fw-bold mb-3">Sign In</h2>
    <input v-model.trim="email" type="email" class="form-control mb-2" placeholder="Email" />
    <input v-model="password" type="password" class="form-control mb-3" placeholder="Password" />
    <p v-if="err" class="text-danger small">{{ err }}</p>
    <Button label="Login" :disabled="loading" />
  </form>
</template>


