<!-- src/pages/Registration.vue -->
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()


const name = ref('')
const email = ref('')
const password = ref('')
const gender = ref('')
const inAu = ref(false)
const goals = ref('')
const err = ref('')

function doRegister () {
  err.value = ''

  // 验证逻辑
  if (name.value.trim().length < 3) {
    err.value = 'Name must be at least 3 characters'
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    err.value = 'Please enter a valid email'
    return
  }

  if (password.value.length < 8) {
    err.value = 'Password must be at least 8 characters'
    return
  }
  if (!/[A-Z]/.test(password.value)) {
    err.value = 'Password must contain at least one uppercase letter'
    return
  }

  if (!gender.value) {
    err.value = 'Please select a gender'
    return
  }

  
  auth.register({
    name: name.value.trim(),
    email: email.value.trim(),
    password: password.value, 
    inAustralia: inAu.value,
    gender: gender.value,
    goals: goals.value.trim(),
  })

 
  router.push('/auth/login')
}
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-lg-6">
      
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <h4 class="mb-3">Register</h4>

          <div class="mb-2">
            <label class="form-label">Preferred Name</label>
            <input v-model="name" class="form-control" placeholder="Alex" required />
          </div>

          <div class="mb-2">
            <label class="form-label">Email</label>
            <input v-model="email" type="email" class="form-control" placeholder="alex@example.com" required />
          </div>

          <div class="mb-2">
            <label class="form-label">Password</label>
            <input v-model="password" type="password" class="form-control" placeholder="StrongPass123" required />
            <div class="form-text">≥ 8 chars & at least 1 uppercase</div>
          </div>

          <div class="mb-2">
            <label class="form-label">Gender</label>
            <select v-model="gender" class="form-select" required>
              <option disabled value="">-- select --</option>
              <option value="female">female</option>
              <option value="male">male</option>
              <option value="other">other</option>
            </select>
          </div>

          <div class="form-check mb-2">
            <input v-model="inAu" id="inAu" type="checkbox" class="form-check-input" />
            <label class="form-check-label" for="inAu">In Australia</label>
          </div>

          <div class="mb-3">
            <label class="form-label">Goals / Concerns</label>
            <textarea v-model="goals" class="form-control" rows="3"></textarea>
          </div>

          <button class="btn btn-dark w-100" @click="doRegister">Register</button>
          <div class="text-danger mt-3" v-if="err">{{ err }}</div>
        </div>
      </div>

      
      <div class="card shadow-sm">
        <div class="card-body text-center">
          <p class="mb-2">Already have an account?</p>
          <router-link to="/auth/login" class="btn btn-outline-dark">Go to Login</router-link>
        </div>
      </div>
    </div>
  </div>
</template>
