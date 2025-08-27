<!-- src/App.vue -->
<script setup>
import { useAuthStore } from '@/stores/auth'
import { onMounted } from 'vue'
const auth = useAuthStore()
onMounted(() => auth.seedAdminOnce())
</script>

<template>
  <div class="container py-3">
    <nav class="d-flex gap-3 align-items-center mb-3 border-bottom pb-2">
      <strong>Demo</strong>
      <router-link to="/">Register/Login</router-link>
      <router-link to="/profile">My Profile</router-link>
      <router-link to="/admin/users">Admin · Users</router-link>
      <span class="ms-auto">
        <span v-if="auth.currentUser">Hello, {{ auth.currentUser.name }} ({{ auth.currentUser.role }})</span>
      </span>
    </nav>
    <router-view />
  </div>
</template>


