<!-- src/pages/AdminUsers.vue -->
<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
const q = ref('')
const users = computed(() => {
  if (!q.value) return auth.users
  return auth.users.filter(u =>
    u.name.toLowerCase().includes(q.value.toLowerCase()) ||
    u.gender?.includes(q.value.toLowerCase())
  )
})
const mask = (s='') => '•'.repeat(Math.min(String(s).length, 10))
</script>

<template>
  <div class="d-flex align-items-center gap-2 mb-2">
    <h4 class="m-0">Users</h4>
    <span class="badge bg-dark">{{ users.length }}</span>
    <span class="ms-auto">
      <router-link class="btn btn-sm btn-outline-secondary" to="/profile">My Profile</router-link>
    </span>
  </div>

  <InputText v-model="q" placeholder="Search by name or gender" class="w-100 mb-2" />

  <DataTable :value="users" tableStyle="min-width: 48rem" stripedRows>
    <Column field="name" header="Preferred Name" sortable />
    <Column field="password" header="Portal Password">
      <template #body="{ data }">{{ mask(data.password) }}</template>
    </Column>
    <Column field="inAustralia" header="In Australia" sortable>
      <template #body="{ data }">{{ data.inAustralia ? 'Yes' : 'No' }}</template>
    </Column>
    <Column field="gender" header="Gender" sortable />
    <Column field="goals" header="Goals / Concerns" />
    <Column header="Actions" style="width: 8rem">
      <template #body="{ data }">
        <button class="btn btn-sm btn-outline-danger" @click="auth.removeUser(data.id)">Delete</button>
      </template>
    </Column>
  </DataTable>
</template>
