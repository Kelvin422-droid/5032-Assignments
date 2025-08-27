<!-- src/pages/Profile.vue -->
<script setup>
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
const u = auth.currentUser
const mask = (s='') => '•'.repeat(Math.min(String(s).length, 10))
</script>

<template>
  <h4>My Profile</h4>
  <Card v-if="u" class="my-3">
    <template #title>Client</template>
    <template #content>
      <p><strong>Preferred Name:</strong> {{ u.name }}</p>
      <p><strong>Portal Password:</strong> {{ mask(u.password) }}</p>
      <p><strong>In Australia:</strong> {{ u.inAustralia ? 'Yes' : 'No' }}</p>
      <p><strong>Gender:</strong> {{ u.gender }}</p>
      <p><strong>Goals / Concerns:</strong> {{ u.goals || '-' }}</p>
      <Tag :value="u.role.toUpperCase()" />
    </template>
  </Card>

  <button class="btn btn-outline-secondary" @click="$router.push('/')">Back</button>
</template>
