<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'

const router = useRouter()
const email = ref('')
const password = ref('')
const err = ref('')
const loading = ref(false)

const validate = () => {
  err.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    err.value = 'Invalid email.'
    return false
  }
  if (password.value.length < 8) {
    err.value = 'Password should be at least 8 characters.'
    return false
  }
  return true
}

const forgot = async () => {
  if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    err.value = 'Enter a valid email to reset password.'
    return
  }
  await sendPasswordResetEmail(auth, email.value)
  err.value = 'Password reset email sent. Please check your inbox.'
}

const login = async () => {
  if (!validate()) return
  loading.value = true
  err.value = ''
  try {
    const cred = await signInWithEmailAndPassword(auth, email.value, password.value)
    const uid = cred.user.uid

    // 🔎 补救逻辑：检查 Firestore 是否已有用户资料
    const userRef = doc(db, 'users', uid)
    const snap = await getDoc(userRef)
    if (!snap.exists()) {
      await setDoc(userRef, {
        email: cred.user.email,
        username: cred.user.email.split('@')[0], // 默认用户名
        gender: '-',
        inAustralia: false,
        goals: '-',
        createdAt: serverTimestamp()
      })
    }

    // 🔎 同步角色
    const roleRef = doc(db, 'roles', uid)
    const roleSnap = await getDoc(roleRef)
    if (!roleSnap.exists()) {
      await setDoc(roleRef, {
        role: 'user',
        createdAt: serverTimestamp()
      })
    }

    // 登录成功 → 回首页
    router.push('/')
  } catch (e) {
    console.error('Login error:', e)
    err.value =
      e.code === 'auth/wrong-password'
        ? 'Wrong password.'
        : e.code === 'auth/user-not-found'
        ? 'No user with this email.'
        : 'Login failed.'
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

    <p class="mt-3 text-muted">
      Don’t have an account?
      <span
        class="text-primary"
        style="cursor:pointer; text-decoration:underline;"
        @click="$router.push('/auth/firebase-register')"
      >
        Register here
      </span>.
    </p>
  </form>
</template>





