<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'

const router = useRouter()
const loading = ref(true)
const errorText = ref('')
const role = ref('user')
const userData = ref({ username:'-', email:'-', gender:'-', inAustralia:false, goals:'-' })

const logout = async () => { await signOut(auth); router.push('/auth/firebase-signin') }

onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    if (!user) { router.push('/auth/firebase-signin'); return }
    const refUser = doc(db, 'users', user.uid)     // ⚠️ 只允许读自己的 UID 文档
    console.log('[profile read]', 'users', user.uid)
    onSnapshot(refUser, (snap) => {
      loading.value = false
      if (!snap.exists()) {
        errorText.value = 'Profile not found.'
        return
      }
      const data = snap.data() || {}
      userData.value = {
        username: data.username ?? '-',
        email: data.email ?? user.email ?? '-',
        gender: data.gender ?? '-',
        inAustralia: !!data.inAustralia,
        goals: data.goals ?? '-',
      }
      role.value = data.role ?? 'user'
    }, (err) => {
      loading.value = false
      errorText.value = 'Failed to load profile: ' + err.message
    })
  })
})
</script>

<template>
  <section class="container py-5">
    <h2 class="fw-bold mb-4">My Profile</h2>
    <div v-if="loading">Loading…</div>

    <div v-else class="card p-4">
      <p v-if="errorText" class="text-danger small">{{ errorText }}</p>

      <p><b>Username:</b> {{ userData.username }}</p>
      <p><b>Email:</b> {{ userData.email }}</p>
      <p><b>Role:</b> {{ role }}</p>
      <p><b>Gender:</b> {{ userData.gender }}</p>
      <p><b>In Australia:</b> {{ userData.inAustralia ? 'Yes' : 'No' }}</p>
      <p><b>Goals:</b> {{ userData.goals }}</p>

      <Button class="mt-3" label="Logout" severity="danger" @click="logout" />
    </div>
  </section>
</template>



