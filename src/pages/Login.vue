<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const name = ref('')
const password = ref('')
const err = ref('')

async function doLogin () {
  err.value = ''
  if (!name.value.trim() || !password.value) {
    err.value = 'Please enter username and password'
    return
  }

  try {
    await auth.login({ name: name.value.trim(), password: password.value })

    
    const q = route.query.redirect
    const back = typeof q === 'string' ? q : '/'
    router.push(back)
  } catch (e) {
    err.value = e?.message || 'Login failed'
  }
}
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <div class="card shadow-sm">
          <div class="card-body">
            <h4 class="mb-3">Login</h4>

            <div class="mb-3">
              <label class="form-label">Username</label>
              <input v-model="name" type="text" class="form-control" placeholder="Enter your username" />
            </div>

            <div class="mb-3">
              <label class="form-label">Password</label>
              <input v-model="password" type="password" class="form-control" placeholder="Enter your password" />
            </div>

            <button class="btn btn-dark w-100" @click="doLogin">Login</button>
            <div v-if="err" class="text-danger mt-3">{{ err }}</div>

            <div class="text-center mt-3">
             
              <router-link
                :to="{ path: '/auth/register', query: { redirect: typeof route.query.redirect === 'string' ? route.query.redirect : '/' } }"
                class="link-dark"
              >
                No account? Register
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>



