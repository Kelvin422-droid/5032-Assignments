<template>
  <form class="container py-5" @submit.prevent="login" novalidate style="max-width: 420px;">
    <h2 class="fw-bold mb-4">Sign In</h2>

    <input
      v-model.trim="email"
      type="email"
      class="form-control mb-3"
      placeholder="Email"
      autocomplete="email"
      required
    />
    <input
      v-model="password"
      type="password"
      class="form-control mb-2"
      placeholder="Password"
      autocomplete="current-password"
      required
    />

    <div class="d-flex justify-content-between align-items-center mb-3">
      <small class="text-primary" style="cursor:pointer" @click="forgot">Forgot password?</small>
    </div>

    <p v-if="err" class="text-danger small mb-3">{{ err }}</p>

    <Button type="submit" :disabled="loading" label="Login" class="w-100" />

    <p class="mt-3 text-muted">
      Don’t have an account?
      <RouterLink to="/auth/firebase-register" class="text-primary" style="text-decoration:underline;">
        Register here
      </RouterLink>.
    </p>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { signInWithEmailAndPassword, sendPasswordResetEmail, getIdTokenResult } from 'firebase/auth'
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
  err.value = ''
  if (!/^\S+@\S+\.\S+$/.test(email.value)) {
    err.value = 'Enter a valid email to reset password.'
    return
  }
  try {
    await sendPasswordResetEmail(auth, email.value)
    err.value = 'Password reset email sent. Please check your inbox.'
  } catch (e) {
    console.error('Reset password error:', e)
    err.value = 'Failed to send reset email.'
  }
}

// 管理员判定：claims → users/{uid}.role → roles/{uid} → Admin/{uid}
async function resolveIsAdmin(user) {
  // 1) custom claims（如果用云函数提权，会在这里体现）
  try {
    await user.getIdToken(true) // 强刷，拿最新 claims
    const { claims } = await getIdTokenResult(user)
    if (claims?.admin === true) return true
  } catch (_) {}

  // 2) users/{uid}.role
  try {
    const u = await getDoc(doc(db, 'users', user.uid))
    if (u.exists() && (u.data().role === 'admin' || u.data().isAdmin === true)) return true
  } catch (_) {}

  // 3) roles/{uid}
  try {
    const r = await getDoc(doc(db, 'roles', user.uid))
    if (r.exists() && (r.data().role === 'admin' || r.data().isAdmin === true)) return true
  } catch (_) {}

  // 4) Admin/{uid}
  try {
    const a = await getDoc(doc(db, 'Admin', user.uid))
    if (a.exists() && (a.data().role === 'admin' || a.data().isAdmin === true)) return true
  } catch (_) {}

  return false
}

const login = async () => {
  if (!validate()) return
  loading.value = true
  err.value = ''
  try {
    const cred = await signInWithEmailAndPassword(auth, email.value, password.value)
    const user = cred.user
    const uid = user.uid

    // 刷新 ID Token（确保 claims 最新）
    try { await user.getIdToken(true) } catch (_) {}

    // 1) 确保 users/{uid} 文档存在（首登或老账号自动补档）
    try {
      const userDocRef = doc(db, 'users', uid)
      const userSnap = await getDoc(userDocRef)
      if (!userSnap.exists()) {
        await setDoc(userDocRef, {
          email: user.email,
          username: user.displayName || (user.email ? user.email.split('@')[0] : 'User'),
          gender: '-',
          inAustralia: false,
          goals: '-',
          role: 'user',
          createdAt: serverTimestamp()
        }, { merge: true })
      }
    } catch (e) {
      console.warn('ensure users doc failed:', e)
      // 不阻塞登录流程
    }

    // 2) 可选：确保 roles/{uid} 存在（若你的其他页面仍依赖它）
    try {
      const roleRef = doc(db, 'roles', uid)
      const roleSnap = await getDoc(roleRef)
      if (!roleSnap.exists()) {
        await setDoc(roleRef, { role: 'user', createdAt: serverTimestamp() }, { merge: true })
      }
    } catch (e) {
      // 在 C4 规则下前端写 roles 是禁止的，这里静默忽略即可
      console.warn('ensure roles doc failed (ignored):', e)
    }

    // 3) 判断是否管理员并跳转
    const admin = await resolveIsAdmin(user)
    router.push(admin ? '/admin' : '/')
  } catch (e) {
    console.error('Login error:', e)
    const code = e?.code
    err.value =
      code === 'auth/wrong-password' ? 'Wrong password.' :
      code === 'auth/user-not-found' ? 'No user with this email.' :
      'Login failed.'
  } finally {
    loading.value = false
  }
}
</script>







