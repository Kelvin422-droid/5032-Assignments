<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { setDoc, doc, serverTimestamp } from 'firebase/firestore'

const router = useRouter()

// 表单字段
const username = ref('')
const age = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const gender = ref('')
const inAustralia = ref(false)
const goals = ref('')

// 状态
const err = ref('')
const loading = ref(false)

// 验证逻辑
const validate = () => {
  err.value = ''
  if (!username.value) return (err.value = 'Username is required.')
  if (!age.value || isNaN(Number(age.value))) return (err.value = 'Valid age is required.')
  if (!/^\S+@\S+\.\S+$/.test(email.value)) return (err.value = 'Invalid email.')
  if (password.value !== confirmPassword.value) return (err.value = 'Passwords do not match.')
  if (password.value.length < 8) return (err.value = 'Password must be at least 8 characters.')
  return true
}

// 注册
const register = async () => {
  if (!validate()) return
  loading.value = true
  err.value = ''
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.value, password.value)
    const uid = cred.user.uid

    // ✅ 写入 Firestore 用户资料
    await setDoc(doc(db, 'users', uid), {
      username: username.value,
      email: email.value,
      age: age.value,
      gender: gender.value || '-',
      inAustralia: inAustralia.value || false,
      goals: goals.value || '-',
      createdAt: serverTimestamp()
    })

    // ✅ 设置默认角色
    await setDoc(doc(db, 'roles', uid), {
      role: 'user',
      createdAt: serverTimestamp()
    })

    // 注册完成 → 回首页（或 SignIn 页面）
    router.push('/')
  } catch (e) {
    console.error('Register failed:', e)
    err.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="container py-5" @submit.prevent="register" novalidate>
    <h2 class="fw-bold mb-4">Sign Up</h2>

    <input v-model="username" type="text" class="form-control mb-3" placeholder="Full name" />
    <input v-model="age" type="number" class="form-control mb-3" placeholder="Age" />
    <input v-model="email" type="email" class="form-control mb-3" placeholder="Email" />

    <input v-model="password" type="password" class="form-control mb-3" placeholder="Password" />
    <input v-model="confirmPassword" type="password" class="form-control mb-3" placeholder="Confirm password" />

    <input v-model="gender" type="text" class="form-control mb-3" placeholder="Gender" />
    <div class="form-check mb-3">
      <input v-model="inAustralia" type="checkbox" class="form-check-input" id="australiaCheck" />
      <label for="australiaCheck" class="form-check-label">Currently in Australia</label>
    </div>
    <input v-model="goals" type="text" class="form-control mb-3" placeholder="Your goals" />

    <p v-if="err" class="text-danger small mb-3">{{ err }}</p>
    <Button type="submit" :disabled="loading" label="Register" />

    <p class="mt-3 text-muted">
      Already have an account?
      <span
        class="text-primary"
        style="cursor:pointer; text-decoration:underline;"
        @click="$router.push('/auth/firebase-login')"
      >
        Sign in
      </span>.
    </p>
  </form>
</template>

