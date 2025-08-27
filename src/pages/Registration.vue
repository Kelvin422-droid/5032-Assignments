<!-- src/pages/Registration.vue -->
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const name = ref('')
const password = ref('')
const inAu = ref(false)
const gender = ref('female')
const goals = ref('')
const asAdmin = ref(false) // 勾选则注册为管理员（仅演示）

const loginName = ref('')
const loginPwd = ref('')
const err = ref('')

function doRegister() {
  err.value = ''
  if (name.value.length < 3) { err.value = 'Name min 3 chars'; return }
  if (!/[A-Z]/.test(password.value) || !/[a-z]/.test(password.value) || !/[0-9]/.test(password.value) || !/[#?!@$%^&*-]/.test(password.value)) {
    err.value = 'Weak password (need A/a/0/special)'
    return
  }
  auth.register({
    name: name.value.trim(),
    password: password.value,
    inAustralia: inAu.value,
    gender: gender.value,
    goals: goals.value.trim()
  }, asAdmin.value ? 'admin' : 'user')
  router.push('/profile')
}

function doLogin() {
  err.value = ''
  try {
    auth.login(loginName.value.trim(), loginPwd.value)
    if (auth.isAdmin) router.push('/admin/users')
    else router.push('/profile')
  } catch (e) { err.value = e.message }
}
</script>

<template>
  <div class="row g-4">
    <div class="col-md-6">
      <h4>Register</h4>
      <div class="mb-2">
        <label class="form-label">Preferred Name</label>
        <input v-model="name" class="form-control" placeholder="Alex" />
      </div>
      <div class="mb-2">
        <label class="form-label">Portal Password</label>
        <input v-model="password" type="password" class="form-control" placeholder="Strong#123" />
        <div class="form-text">需要含 A/a/数字/特殊符号</div>
      </div>
      <div class="form-check mb-2">
        <input v-model="inAu" id="inAu" type="checkbox" class="form-check-input">
        <label class="form-check-label" for="inAu">In Australia</label>
      </div>
      <div class="mb-2">
        <label class="form-label">Gender</label>
        <select v-model="gender" class="form-select">
          <option value="female">female</option>
          <option value="male">male</option>
          <option value="other">other</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label">Goals / Concerns</label>
        <textarea v-model="goals" class="form-control" rows="2"></textarea>
      </div>
      <div class="form-check mb-3">
        <input v-model="asAdmin" id="asAdmin" type="checkbox" class="form-check-input">
        <label class="form-check-label" for="asAdmin">Register as Admin (演示)</label>
      </div>
      <button class="btn btn-dark" @click="doRegister">Start now</button>
    </div>

    <div class="col-md-6">
      <h4>Login</h4>
      <div class="mb-2">
        <label class="form-label">Name</label>
        <input v-model="loginName" class="form-control" />
      </div>
      <div class="mb-3">
        <label class="form-label">Password</label>
        <input v-model="loginPwd" type="password" class="form-control" />
      </div>
      <button class="btn btn-outline-dark" @click="doLogin">Login</button>
      <div class="text-danger mt-3" v-if="err">{{ err }}</div>
      <div class="mt-2 small text-muted">默认已内置一个管理员：<code>Admin / Admin#123</code></div>
    </div>
  </div>
</template>
