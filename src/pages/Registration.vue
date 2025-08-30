<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const name = ref('')
const password = ref('')
const gender = ref('')
const inAu = ref(false)
const goals = ref('')
const err = ref('')

function doRegister () {
  err.value = ''

  if (name.value.trim().length < 3) {
    err.value = 'Name must be at least 3 characters'
    return
  }

  if (password.value.length < 8 || !/[A-Z]/.test(password.value)) {
    err.value = 'Password must be ≥ 8 chars and contain at least one uppercase'
    return
  }

  if (!gender.value) {
    err.value = 'Please select a gender'
    return
  }

  try {
    auth.register({
      name: name.value.trim(),
      password: password.value,
      inAustralia: inAu.value,
      gender: gender.value,
      goals: goals.value.trim(),
    })
    
    const q = route.query.redirect
    const back = typeof q === 'string' ? q : '/'
    router.push(back)
  } catch (e) {
    err.value = e.message
  }
}
</script>

<template>
  <div class="row justify-content-center container py-5 mx-auto">
    <div class="col-lg-6">
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <h4 class="mb-3">Register</h4>

          <!-- Name -->
          <div class="mb-2">
            <label class="form-label">Preferred Name</label>
            <input v-model="name" class="form-control" required placeholder="Your display name" />
          </div>

          <!-- Password -->
          <div class="mb-2">
            <label class="form-label">Password</label>
            <input v-model="password" type="password" class="form-control" required placeholder="Enter a strong password" />
           
            <small class="form-text text-muted">
              ≥ 8 chars &amp; at least 1 uppercase
            </small>
          </div>

          <!-- Gender -->
          <div class="mb-2">
            <label class="form-label">Gender</label>
            <select v-model="gender" class="form-select" required>
              <option disabled value="">-- select --</option>
              <option value="female">female</option>
              <option value="male">male</option>
              <option value="other">other</option>
            </select>
          </div>

          <!-- In Australia -->
          <div class="form-check mb-2">
            <input v-model="inAu" id="inAu" type="checkbox" class="form-check-input" />
            <label class="form-check-label" for="inAu">In Australia</label>
          </div>

          <!-- Goals -->
          <div class="mb-3">
            <label class="form-label">Goals / Concerns</label>
            <textarea v-model="goals" class="form-control" rows="3" placeholder="Optional"></textarea>
          </div>

          <!-- Register Button -->
          <button class="btn btn-dark w-100" @click="doRegister">Register</button>
          <div class="text-danger mt-3" v-if="err">{{ err }}</div>
        </div>
      </div>

      <div class="card shadow-sm">
        <div class="card-body text-center">
          <p class="mb-2">Already have an account?</p>
          
          <router-link
            :to="{ path: '/auth/login', query: { redirect: typeof route.query.redirect === 'string' ? route.query.redirect : '/' } }"
            class="btn btn-outline-dark"
          >Go to Login</router-link>
        </div>
      </div>
    </div>
  </div>
</template>
