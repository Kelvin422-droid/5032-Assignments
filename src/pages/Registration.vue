<!-- src/pages/Registration.vue -->
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

// Register form state
const name = ref('')
const password = ref('')
const inAu = ref(false)
const gender = ref('female')
const goals = ref('')
const asAdmin = ref(false)      // demo only: register as admin when checked
const err = ref('')

function doRegister () {
  err.value = ''

  // Basic validations
  if (name.value.trim().length < 3) {
    err.value = 'Name must be at least 3 characters'
    return
  }
  // Password rule: ≥8 chars AND at least one uppercase letter
  if (password.value.length < 8) {
    err.value = 'Password must be at least 8 characters'
    return
  }
  if (!/[A-Z]/.test(password.value)) {
    err.value = 'Password must contain at least one uppercase letter'
    return
  }

  // Save to store
  auth.register(
    {
      name: name.value.trim(),
      password: password.value,
      inAustralia: inAu.value,
      gender: gender.value,
      goals: goals.value.trim(),
    },
    asAdmin.value ? 'admin' : 'user'
  )

  // Go to profile after registration
  router.push('/profile')
}
</script>

<template>
  <div class="row justify-content-center">
    <div class="col-lg-8">
      <h4 class="mb-3">Register</h4>

      <div class="card shadow-sm">
        <div class="card-body">
          <!-- Preferred Name -->
          <div class="mb-2">
            <label class="form-label">Preferred Name</label>
            <input v-model="name" class="form-control" placeholder="Alex" />
          </div>

          <!-- Password -->
          <div class="mb-2">
            <label class="form-label">Portal Password</label>
            <input
              v-model="password"
              type="password"
              class="form-control"
              placeholder="StrongPass123"
            />
            <div class="form-text">
              Password must be ≥ 8 characters and include at least one uppercase letter
            </div>
          </div>

          <!-- In Australia -->
          <div class="form-check mb-2">
            <input v-model="inAu" id="inAu" type="checkbox" class="form-check-input" />
            <label class="form-check-label" for="inAu">In Australia</label>
          </div>

          <!-- Gender -->
          <div class="mb-2">
            <label class="form-label">Gender</label>
            <select v-model="gender" class="form-select">
              <option value="female">female</option>
              <option value="male">male</option>
              <option value="other">other</option>
            </select>
          </div>

          <!-- Goals / Concerns -->
          <div class="mb-3">
            <label class="form-label">Goals / Concerns</label>
            <textarea v-model="goals" class="form-control" rows="3"></textarea>
          </div>

          <!-- (Optional) Register as Admin for demo -->
          <div class="form-check mb-3">
            <input v-model="asAdmin" id="asAdmin" type="checkbox" class="form-check-input" />
            <label class="form-check-label" for="asAdmin">Register as Admin (demo)</label>
          </div>

          <!-- Submit -->
          <button class="btn btn-dark" @click="doRegister">Start now</button>

          <!-- Error -->
          <div class="text-danger mt-3" v-if="err">{{ err }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
