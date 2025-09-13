<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { setDoc, doc, serverTimestamp } from 'firebase/firestore'
import { sanitizeText } from '@/utils/sanitize'


const router = useRouter()


const username = ref('')
const age = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const gender = ref('')
const inAustralia = ref(false)
const goals = ref('')


const err = ref('')
const loading = ref(false)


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


const register = async () => {
  if (!validate()) return
  loading.value = true
  err.value = ''
  try {
    
    const cred = await createUserWithEmailAndPassword(auth, email.value, password.value)
    const user = cred.user
    

    
    await updateProfile(user, { displayName: username.value })

    
  await setDoc(
  doc(db, 'users', user.uid),
  {
    username: sanitizeText(username.value, 30),   
    email: user.email,
    age: Number(age.value) || null,
    gender: sanitizeText(gender.value, 20),
    inAustralia: !!inAustralia.value,
    goals: sanitizeText(goals.value, 280),        
    createdAt: serverTimestamp()
  },
  { merge: true }
)

    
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


