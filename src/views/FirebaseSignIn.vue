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
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'

const router = useRouter()
const email = ref('')
const password = ref('')
const err = ref('')
const loading = ref(false)

const login = async () => {
  err.value = ''
  loading.value = true
  try {
    const cred = await signInWithEmailAndPassword(auth, email.value, password.value)
    const user = cred.user

    const refUser = doc(db, 'users', user.uid)
    const snap = await getDoc(refUser)

    if (!snap.exists()) {
     
      await setDoc(refUser, {
        email: user.email,
        username: user.displayName || (user.email ? user.email.split('@')[0] : 'User'),
        gender: '-',
        inAustralia: false,
        goals: '-',
        role: 'user',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    } else {
      
      await updateDoc(refUser, {
        email: user.email,
        username: user.displayName || (user.email ? user.email.split('@')[0] : 'User'),
        updatedAt: serverTimestamp(),
      })
    }

    router.push('/profile')
  } catch (e) {
    console.warn('login/ensure users doc error:', e)
    err.value =
      e?.code === 'auth/invalid-credential' ? 'Wrong email or password.' :
      e?.code === 'auth/user-not-found' ? 'No user with this email.' :
      'Login failed.'
  } finally {
    loading.value = false
  }
}
</script>
