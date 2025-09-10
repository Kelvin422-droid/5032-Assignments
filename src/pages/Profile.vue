<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

const router = useRouter()
const loading = ref(true)
const u = ref({ username: '-', gender: '-', inAustralia: false, goals: '-' })
const role = ref('-')

onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (!user) { router.push('/auth/firebase-login'); return }
    const us = await getDoc(doc(db, 'users', user.uid))
    if (us.exists()) {
      const d = us.data()
      u.value.username = d.username || '-'
      u.value.gender = d.gender || '-'
      u.value.inAustralia = !!d.inAustralia
      u.value.goals = d.goals || '-'
    }
    const rs = await getDoc(doc(db, 'roles', user.uid))
    role.value = rs.exists() ? (rs.data().role || '-') : '-'
    loading.value = false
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
      <p><b>Username:</b> {{ u.username }}</p>
      <p><b>Role:</b> {{ role }}</p>
      <p><b>Gender:</b> {{ u.gender }}</p>
      <p><b>In Australia:</b> {{ u.inAustralia ? 'Yes' : 'No' }}</p>
      <p><b>Goals:</b> {{ u.goals }}</p>

      <Button class="mt-3" label="Logout" severity="danger" @click="logout" />
    </div>
  </section>
</template>

