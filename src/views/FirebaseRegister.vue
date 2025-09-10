<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import {
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'

const router = useRouter()

// 表单字段 —— 与 Profile 对齐
const username = ref('')          // Profile: Username
const gender = ref('')            // Profile: Gender
const inAustralia = ref(false)    // Profile: In Australia
const goals = ref('')             // Profile: Goals
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

// UI 状态
const err = ref('')
const loading = ref(false)

const pwOk = () => {
  const v = password.value || ''
  return { len: v.length >= 8, up: /[A-Z]/.test(v), low: /[a-z]/.test(v), d: /\d/.test(v) }
}
const validate = () => {
  err.value = ''
  if (!username.value.trim()) { err.value='Username is required.'; return false }
  if (!/^\S+@\S+\.\S+$/.test(email.value)) { err.value='Invalid email.'; return false }
  const r = pwOk()
  if (!r.len || !r.up || !r.low || !r.d) { err.value='Password ≥ 8 chars with upper, lower and a number.'; return false }
  if (password.value !== confirmPassword.value) { err.value='Passwords do not match.'; return false }
  return true
}
const nice = (code) => ({
  'auth/email-already-in-use': 'This email is already registered. Please sign in.',
  'auth/weak-password': 'Password is too weak. Please meet the rules above.',
  'auth/invalid-email': 'Email address is invalid.',
  'permission-denied': 'Permission denied. Check Firestore security rules.',
  'auth/network-request-failed': 'Network error. Please try again.',
})[code] || 'Register failed. Please try again.'

const register = async () => {
  if (!validate()) return
  loading.value = true; err.value = ''
  try {
    // 预检查邮箱是否已注册
    const methods = await fetchSignInMethodsForEmail(auth, email.value)
    if (methods?.length) { err.value = nice('auth/email-already-in-use'); loading.value=false; return }

    // 创建账号（成功后为已登录态）
    const cred = await createUserWithEmailAndPassword(auth, email.value, password.value)
    const uid = cred.user.uid

    // 写入资料（users/{uid}）
    await setDoc(doc(db, 'users', uid), {
      email: email.value,
      username: username.value,
      gender: gender.value || null,
      inAustralia: !!inAustralia.value,
      goals: goals.value || null,
      createdAt: serverTimestamp()
    }, { merge: true })

    // 写入角色（roles/{uid}）
    await setDoc(doc(db, 'roles', uid), {
      role: 'user',
      updatedAt: serverTimestamp()
    }, { merge: true })

    // 成功 → 保持登录 → 回首页
    router.push('/')
  } catch (e) {
    err.value = nice(e?.code) + (e?.message ? ` (${e.message})` : '')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="container py-5" @submit.prevent="register" novalidate>
    <h2 class="fw-bold mb-4">Sign Up</h2>

    <input v-model.trim="username" class="form-control mb-3" placeholder="Full name / Username" />
    <input v-model.trim="email" type="email" class="form-control mb-3" placeholder="Email" />

    <div class="row g-3 mb-3">
      <div class="col-md-6">
        <select v-model="gender" class="form-select">
          <option value="">Gender (optional)</option>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
          <option value="Non-binary">Non-binary</option>
          <option value="Prefer not to say">Prefer not to say</option>
        </select>
      </div>
      <div class="col-md-6 d-flex align-items-center">
        <input id="au" type="checkbox" class="form-check-input me-2" v-model="inAustralia" />
        <label for="au" class="form-check-label">In Australia</label>
      </div>
    </div>

    <textarea v-model.trim="goals" rows="2" class="form-control mb-3" placeholder="Your goals (optional)"></textarea>

    <input v-model="password" type="password" class="form-control mb-2" placeholder="Password" />
    <ul class="small mb-2 ps-3">
      <li :class="{'text-success': pwOk().len}">≥ 8 characters</li>
      <li :class="{'text-success': pwOk().up}">at least 1 uppercase</li>
      <li :class="{'text-success': pwOk().low}">at least 1 lowercase</li>
      <li :class="{'text-success': pwOk().d}">at least 1 number</li>
    </ul>
    <input v-model="confirmPassword" type="password" class="form-control mb-3" placeholder="Confirm password" />

    <p v-if="err" class="text-danger small mb-3">{{ err }}</p>
    <Button type="submit" :disabled="loading" label="Register" />

    <!-- NEW: 去登录提示 -->
    <p class="mt-3 text-muted">
      If you already have an account,
      <span
        class="text-primary"
        style="cursor:pointer; text-decoration:underline;"
        @click="$router.push('/auth/firebase-login')"
      >please sign in</span>.
    </p>
  </form>
</template>
