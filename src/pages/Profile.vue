<!-- src/pages/Profile.vue -->
<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

function doLogout () {
  auth.logout()
  router.push('/')   // 退出回首页
}

// 小工具：把 gender 首字母大写显示
function cap (s) {
  if (!s) return '-'
  return s.charAt(0).toUpperCase() + s.slice(1)
}
</script>

<template>
  <div class="container py-5">
    <div class="card shadow-sm mb-4">
      <div class="card-body">
        <h4 class="mb-3">My Profile</h4>

        <!-- 改为 Username，并显示 currentUser 的 name -->
        <p class="mb-1"><strong>Username:</strong> {{ auth.currentUser?.name || '-' }}</p>
        <p class="mb-1"><strong>Role:</strong> {{ auth.currentUser?.role || '-' }}</p>
        <p class="mb-1"><strong>Gender:</strong> {{ cap(auth.currentUser?.gender) }}</p>
        <p class="mb-1">
          <strong>In Australia:</strong> {{ auth.currentUser?.inAustralia ? 'Yes' : 'No' }}
        </p>
        <p class="mb-1"><strong>Goals:</strong> {{ auth.currentUser?.goals || '-' }}</p>

        <button class="btn btn-outline-danger mt-3" @click="doLogout">Logout</button>
      </div>
    </div>

    <!-- 仅 admin 显示所有用户表 -->
    <div v-if="auth.currentUser?.role === 'admin'" class="card shadow-sm">
      <div class="card-body">
        <h5 class="mb-3">All Registered Users</h5>
        <DataTable :value="auth.users" dataKey="name" tableStyle="min-width: 50rem">
          <Column field="name" header="Name" sortable />
          <Column field="gender" header="Gender" sortable />
          <Column header="In Australia">
            <template #body="{ data }">{{ data.inAustralia ? 'Yes' : 'No' }}</template>
          </Column>
          <Column field="goals" header="Goals / Concerns" />
          <Column field="role" header="Role" sortable />
        </DataTable>
        <div v-if="!auth.users?.length" class="text-muted mt-2">No users yet.</div>
      </div>
    </div>
  </div>
</template>
