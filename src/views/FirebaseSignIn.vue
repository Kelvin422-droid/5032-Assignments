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

    <!-- 如果你项目里全局注册了 PrimeVue 的 Button，就用它；否则把这个 Button 改成原生 <button class="btn btn-primary w-100"> -->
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

const login = async () => {
  if (!validate()) return
  loading.value = true
  err.value = ''
  try {
    const cred = await signInWithEmailAndPassword(auth, email.value, password.value)
    const uid = cred.user.uid
    const user = cred.user

    // 1) 确保 users/{uid} 文档存在（第一次登录的老账号自动补档，防止 Profile 为空）
    const userDocRef = doc(db, 'users', uid)
    const userSnap = await getDoc(userDocRef)
    if (!userSnap.exists()) {
      await setDoc(userDocRef, {
        email: user.email,
        username: user.displayName || user.email.split('@')[0],
        gender: '-',
        inAustralia: false,
        goals: '-',
        role: 'user',            // 便于 Admin 面板直接读取
        createdAt: serverTimestamp()
      })
    }

    // 2) 可选：确保 roles/{uid} 存在（如你项目其他地方还在读这个集合）
    const roleRef = doc(db, 'roles', uid)
    const roleSnap = await getDoc(roleRef)
    if (!roleSnap.exists()) {
      await setDoc(roleRef, {
        role: 'user',
        createdAt: serverTimestamp()
      })
    }

    // 3) 判断是否 Admin（写死使用 Admin/{uid} 集合）
    const adminDocRef = doc(db, 'Admin', uid)
    const adminDocSnap = await getDoc(adminDocRef)

    if (adminDocSnap.exists() && adminDocSnap.data().role === 'admin') {
      // 管理员：跳转 Admin 控制台
      router.push('/admin')
    } else {
      // 普通用户：回首页
      router.push('/')
    }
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






