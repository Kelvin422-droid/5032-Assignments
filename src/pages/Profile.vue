<!-- src/pages/Profile.vue -->
<template>
  <div class="container py-4">
    <h2 class="mb-4">My Profile</h2>

    
    <div class="card shadow-sm mb-4" v-if="auth.currentUser">
      <div class="card-body">
        <h5 class="card-title">{{ auth.currentUser.name }}</h5>
        <p><strong>Email:</strong> {{ auth.currentUser.email || '-' }}</p>
        <p><strong>Role:</strong> {{ auth.currentUser.role }}</p>
        <p><strong>Gender:</strong> {{ auth.currentUser.gender || '-' }}</p>
        <p><strong>In Australia:</strong> {{ auth.currentUser.inAustralia ? 'Yes' : 'No' }}</p>
        <p><strong>Goals:</strong> {{ auth.currentUser.goals || '-' }}</p>

        
        <button class="btn btn-outline-danger mt-3" @click="logout">Logout</button>
      </div>
    </div>

   
    <div v-if="auth.currentUser && auth.currentUser.role === 'admin'">
      <h4 class="mb-3">All Registered Users</h4>
      <DataTable
        :value="auth.users"
        dataKey="email"
        tableStyle="min-width: 40rem"
        responsiveLayout="scroll"
        scrollable
        scrollHeight="400px"
        class="shadow-sm"
      >
        <Column field="name" header="Name" sortable />
        <Column field="email" header="Email" />
        <Column field="gender" header="Gender" />
        <Column header="In Australia" :body="r => (r.inAustralia ? 'Yes':'No')" />
        <Column field="goals" header="Goals / Concerns" />
        <Column field="role" header="Role" />
      </DataTable>
    </div>

   
    <div v-else-if="!auth.currentUser" class="alert alert-info">
      You are not logged in. <router-link to="/login">Go to Login</router-link>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

const auth = useAuthStore()
const router = useRouter()


onMounted(() => {
  if (!auth.currentUser) router.replace('/')
})


function logout () {
  auth.logout()
  router.push('/')
}
</script>

<style scoped>
.card-title { font-weight: 700; }
</style>

