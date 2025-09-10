<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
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

// 简单校验
const validate = () => {
  err.value = ''
  if (!username.value.trim()) return (err.value = 'Username is required.')
  const ageNum = Number(age.value)
  if (!age.value || Number.isNaN(ageNum) || ageNum <= 0) return (err.value = 'Valid age is required.')
  if (!/^\S+@\S+\.\S+$/.test(email.value)) return (err.value = 'Invalid email.')
  if (password.value.length < 8) return (err.value = 'Password must be at least 8 characters.')
  if (password.value !== confirmPassword.value) return (err.value = 'Passwords do not match.')
  return true
}

// 注册
const register = async () => {
  if (!validate()) return
  loading.value = true
  err.value = ''
  try {
    // 1) 账号注册（会自动登录当前用户）
    const cred = await createUserWithEmailAndPassword(auth, email.value, password.value)
    const user = cred.user

    // 2) 同步 Auth 头像名称（Navbar “Hello, username” 会优先用它）
    await updateProfile(user, { displayName: username.value })

    // 3) 写入 Firestore：users/{uid}（默认角色直接放在这里）
    await setDoc(
      doc(db, 'users', user.uid),
      {
        username: username.value,
        email: user.email,                 // 用后端返回的 email
        age: Number(age.value) || null,    // 转 number
        gender: gender.value || '-',
        inAustralia: !!inAustralia.value,
        goals: goals.value || '-',
        role: 'user',                      // 默认角色
        createdAt: serverTimestamp()
      },
      { merge: true }
    )

    // 4) 成功后跳首页（或你想要的页面）
    router.push('/')
  } catch (e) {
    console.error('Register failed:', e)
    err.value = e?.message || 'Missing or insufficient permissions.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="container py-5" @submit.prevent="register" novalidate>
    <h2 class="fw-bold mb-4">Sign Up</h2>

    <input v-model="username" type="text" class="form-control mb-3" placeholder="Full name" required />
    <input v-model="age" type="number" class="form-control mb-3" placeholder="Age" required />
    <input v-model="email" type="email" class="form-control mb-3" placeholder="Email" required />

    <input v-model="password" type="password" class="form-control mb-3" placeholder="Password (≥8 chars)" required />
    <input v-model="confirmPassword" type="password" class="form-control mb-3" placeholder="Confirm password" required />

    <input v-model="gender" type="text" class="form-control mb-3" placeholder="Gender (optional)" />
    <div class="form-check mb-3">
      <input v-model="inAustralia" type="checkbox" class="form-check-input" id="australiaCheck" />
      <label for="australiaCheck" class="form-check-label">Currently in Australia</label>
    </div>
    <input v-model="goals" type="text" class="form-control mb-3" placeholder="Your goals (optional)" />

    <p v-if="err" class="text-danger small mb-3">{{ err }}</p>
    <Button type="submit" :disabled="loading" :label="loading ? 'Registering…' : 'Register'" />

    <p class="mt-3 text-muted">
      Already have an account?
      <span class="text-primary" style="cursor:pointer; text-decoration:underline;" @click="$router.push('/auth/firebase-login')">
        Sign in
      </span>.
    </p>
  </form>
</template>


