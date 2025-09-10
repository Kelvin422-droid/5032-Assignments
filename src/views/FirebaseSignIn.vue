<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '@/main'
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'

const router = useRouter()
const email = ref('')
const password = ref('')
const err = ref('')
const loading = ref(false)

const validate = () => {
  err.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value)) { err.value = 'Invalid email.'; return false }
  if (password.value.length < 8) { err.value = 'Password should be at least 8 characters.'; return false }
  return true
}

const forgot = async () => {
  if (!/^\S+@\S+\.\S+$/.test(email.value)) { err.value = 'Enter a valid email to reset password.'; return }
  await sendPasswordResetEmail(auth, email.value)
  err.value = 'Password reset email sent. Please check your inbox.'
}

const login = async () => {
  if (!validate()) return
  loading.value = true; err.value = ''
  try {
    await signInWithEmailAndPassword(auth, email.value, password.value)
    router.push('/')   // 登录成功 → 回首页
  } catch (e) {
    err.value = 'Invalid email or password.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="container py-5" @submit.prevent="login" novalidate>
    <h2 class="fw-bold mb-4">Sign In</h2>

    <input v-model.trim="email" type="email" class="form-control mb-3" placeholder="Email" />
    <input v-model="password" type="password" class="form-control mb-2" placeholder="Password" />

    <div class="d-flex justify-content-between align-items-center mb-3">
      <small class="text-primary" style="cursor:pointer" @click="forgot">Forgot password?</small>
    </div>

    <p v-if="err" class="text-danger small mb-3">{{ err }}</p>
    <Button type="submit" :disabled="loading" label="Login" />

    <!-- NEW: 去注册提示 -->
    <p class="mt-3 text-muted">
      Don’t have an account?
      <span
        class="text-primary"
        style="cursor:pointer; text-decoration:underline;"
        @click="$router.push('/auth/firebase-register')"
      >Register here</span>.
    </p>
  </form>
</template>



