<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

const router = useRouter()
const loading = ref(true)
const errorText = ref('')

const userData = ref({ username: '-', email: '-', gender: '-', inAustralia: false, goals: '-' })
const role = ref('-')

onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (!user) { router.push('/auth/firebase-login'); return }
    try {
      const us = await getDoc(doc(db, 'users', user.uid))
      if (us.exists()) {
        const d = us.data()
        userData.value = {
          username: d.username || '-',
          email: d.email || user.email,
          gender: d.gender || '-',
          inAustralia: !!d.inAustralia,
          goals: d.goals || '-'
        }
      }
      const rs = await getDoc(doc(db, 'roles', user.uid))
      role.value = rs.exists() ? (rs.data().role || '-') : '-'
    } catch (e) {
      console.error('Profile load error:', e)
      errorText.value = `Failed to load profile: ${e?.code || ''} ${e?.message || ''}`
    } finally {
      loading.value = false
    }
  })
})

const logout = async () => {
  await signOut(auth)
  router.push('/')
}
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


