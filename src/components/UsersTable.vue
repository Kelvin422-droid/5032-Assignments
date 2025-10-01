<script setup>
import { ref, onMounted, computed } from 'vue'
import { DataTable, Column } from 'primevue'
import { getUsers } from '@/services/firestore'

const rows = 10
const filters = ref({ name: '', email: '', role: '' })
const users = ref([])
const loading = ref(true)

// 模拟数据作为后备
const mockUsers = [
  { id: 'u1', name: 'Alice Johnson', email: 'alice@example.com', role: 'user', gender: 'female', inAustralia: true },
  { id: 'u2', name: 'Bob Smith', email: 'bob@example.com', role: 'admin', gender: 'male', inAustralia: false },
  { id: 'u3', name: 'Carol Williams', email: 'carol@example.com', role: 'user', gender: 'female', inAustralia: true },
  { id: 'u4', name: 'David Brown', email: 'david@example.com', role: 'user', gender: 'male', inAustralia: true },
  { id: 'u5', name: 'Eva Davis', email: 'eva@example.com', role: 'moderator', gender: 'female', inAustralia: false },
  { id: 'u6', name: 'Frank Miller', email: 'frank@example.com', role: 'user', gender: 'male', inAustralia: true },
  { id: 'u7', name: 'Grace Wilson', email: 'grace@example.com', role: 'user', gender: 'female', inAustralia: false },
  { id: 'u8', name: 'Henry Taylor', email: 'henry@example.com', role: 'user', gender: 'male', inAustralia: true },
  { id: 'u9', name: 'Ivy Anderson', email: 'ivy@example.com', role: 'admin', gender: 'female', inAustralia: true },
  { id: 'u10', name: 'Jack Thomas', email: 'jack@example.com', role: 'user', gender: 'male', inAustralia: false },
  { id: 'u11', name: 'Kate Jackson', email: 'kate@example.com', role: 'user', gender: 'female', inAustralia: true },
  { id: 'u12', name: 'Leo White', email: 'leo@example.com', role: 'moderator', gender: 'male', inAustralia: false }
]

onMounted(async () => {
  try {
    const firestoreUsers = await getUsers()
    // 如果Firestore有数据就用，否则用模拟数据
    users.value = firestoreUsers.length > 0 ? firestoreUsers : mockUsers
  } catch (error) {
    console.log('Using mock data for users')
    users.value = mockUsers
  } finally {
    loading.value = false
  }
})

const filtered = computed(() =>
  users.value.filter(
    u => {
      const nameMatch = (u.name || u.username || '').toLowerCase().includes(filters.value.name.toLowerCase())
      const emailMatch = (u.email || '').toLowerCase().includes(filters.value.email.toLowerCase())
      const roleMatch = (u.role || '').toLowerCase().includes(filters.value.role.toLowerCase())
      return nameMatch && emailMatch && roleMatch
    }
  )
)
</script>

<template>
  <div class="mb-4">
    <h3>Users Table</h3>
    <div class="row mb-3">
      <div class="col-md-4">
        <input v-model="filters.name" class="form-control" placeholder="Filter by name" />
      </div>
      <div class="col-md-4">
        <input v-model="filters.email" class="form-control" placeholder="Filter by email" />
      </div>
      <div class="col-md-4">
        <input v-model="filters.role" class="form-control" placeholder="Filter by role" />
      </div>
    </div>
    
    <DataTable 
      :value="filtered" 
      paginator 
      :rows="rows" 
      :loading="loading"
      sortField="name"
      :sortOrder="1"
      class="p-datatable-gridlines"
    >
      <Column field="id" header="ID" sortable style="width: 15%"></Column>
      <Column field="name" header="Name" sortable style="width: 25%">
        <template #body="slotProps">
          {{ slotProps.data.name || slotProps.data.username }}
        </template>
      </Column>
      <Column field="email" header="Email" sortable style="width: 30%"></Column>
      <Column field="role" header="Role" sortable style="width: 15%">
        <template #body="slotProps">
          <span :class="['badge', slotProps.data.role === 'admin' ? 'bg-danger' : slotProps.data.role === 'moderator' ? 'bg-warning' : 'bg-secondary']">
            {{ slotProps.data.role || 'user' }}
          </span>
        </template>
      </Column>
      <Column field="inAustralia" header="Location" sortable style="width: 15%">
        <template #body="slotProps">
          {{ slotProps.data.inAustralia ? '🇦🇺 Australia' : '🌍 International' }}
        </template>
      </Column>
    </DataTable>
  </div>
</template>
