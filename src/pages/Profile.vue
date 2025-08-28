<script setup>
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
const u = auth.currentUser
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-lg-8">
      <h4 class="mb-3">My Profile</h4>

      <div v-if="u" class="card shadow-sm">
        <div class="card-body">
          <h5 class="card-title">Client</h5>
          <p class="mb-2"><b>Preferred Name:</b> {{ u.name }}</p>
          <p class="mb-2"><b>In Australia:</b> {{ u.inAustralia ? 'Yes' : 'No' }}</p>
          <p class="mb-2"><b>Gender:</b> {{ u.gender }}</p>
          <p class="mb-0"><b>Goals / Concerns:</b> {{ u.goals || '-' }}</p>
        </div>
      </div>

      <div v-else class="alert alert-warning">
        You haven't registered yet. Please <router-link to="/auth">register first</router-link>.
      </div>
    </div>
  </div>
</template>

