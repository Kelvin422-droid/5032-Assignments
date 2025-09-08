<template>
  <div class="auth-wrap">
    <h2>Create an Account</h2>

    <form @submit.prevent="register">
      <div class="field">
        <label>Email</label>
        <input v-model="email" type="email" placeholder="Enter email" required />
      </div>

      <div class="field">
        <label>Password</label>
        <input v-model="password" type="password" placeholder="Enter password" required />
      </div>

      <button type="submit" class="btn">Register</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="ok" class="ok">{{ ok }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth'

const email = ref('')
const password = ref('')
const error = ref('')
const ok = ref('')

const router = useRouter()
const auth = getAuth()

const register = async () => {
  error.value = ''
  ok.value = ''
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.value, password.value)
    ok.value = `Firebase Register Successful! Welcome ${cred.user.email}`
    // 注册成功后跳转到登录页（你之前的路由名：FireLogin）
    router.push({ name: 'FireLogin' })
  } catch (e) {
    error.value = e.code || e.message
    console.error('Register failed:', e)
  }
}
</script>

<style scoped>
.auth-wrap { max-width: 420px; margin: 40px auto; padding: 24px; border: 1px solid #ddd; border-radius: 12px; }
.field { margin-bottom: 12px; }
.field label { display:block; margin-bottom: 6px; font-weight: 600; }
.field input { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 8px; }
.btn { width: 100%; padding: 10px; border: none; border-radius: 8px; background: #42b983; color: #fff; cursor: pointer; }
.btn:hover { opacity: .9; }
.error { color: #c62828; margin-top: 10px; }
.ok { color: #2e7d32; margin-top: 10px; }
</style>
