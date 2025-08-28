<!-- src/pages/Profile.vue -->
<template>
  <div class="container py-4">
    <h2 class="mb-4">My Profile</h2>

    <!-- 个人信息卡片（任意用户都可见） -->
    <div class="card shadow-sm mb-4" v-if="auth.currentUser">
      <div class="card-body">
        <h5 class="card-title">{{ auth.currentUser.name }}</h5>
        <p class="card-text"><strong>Role:</strong> {{ auth.currentUser.role }}</p>
        <p class="card-text"><strong>Gender:</strong> {{ auth.currentUser.gender }}</p>
        <p class="card-text">
          <strong>In Australia:</strong> {{ auth.currentUser.inAustralia ? 'Yes' : 'No' }}
        </p>
        <p class="card-text"><strong>Goals:</strong> {{ auth.currentUser.goals || '-' }}</p>
      </div>
    </div>

    <!-- 管理员额外可见：所有注册用户表 -->
    <div v-if="auth.currentUser && auth.currentUser.role === 'admin'">
      <h4 class="mb-3">All Registered Users</h4>
      <DataTable
        :value="auth.users"
        dataKey="name"
        responsiveLayout="scroll"
        scrollable
        scrollHeight="400px"
        tableStyle="min-width: 40rem"
        class="shadow-sm"
      >
        <Column field="name" header="Name" sortable />
        <Column field="gender" header="Gender" />
        <Column
          field="inAustralia"
          header="In Australia"
          :body="row => (row.inAustralia ? 'Yes' : 'No')"
        />
        <Column field="goals" header="Goals / Concerns" />
        <Column field="role" header="Role" />
      </DataTable>
    </div>

    <!-- 未注册的提示 -->
    <div v-if="!auth.currentUser" class="alert alert-warning">
      You haven't registered yet. Please <router-link to="/auth">register first</router-link>.
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

const auth = useAuthStore()
</script>

<style scoped>
.card { border-radius: 12px; }
</style>
