<template>
  <div class="form">
    <!-- 表单 -->
    <form @submit.prevent="submitForm">
      <!-- 第一行：用户名 / 密码 -->
      <div class="row mb-3">
        <!-- Username -->
        <div class="col">
          <label for="username" class="form-label">Username</label>
          <input
            type="text"
            id="username"
            class="form-control"
            v-model="formData.username"
            @blur="() => validateName(true)"
            @input="() => validateName(false)"
            placeholder="Enter your username"
          />
          <div v-if="errors.username" class="text-danger">
            {{ errors.username }}
          </div>
        </div>

        <!-- Password -->
        <div class="col">
          <label for="password" class="form-label">Password</label>
          <input
            type="password"
            id="password"
            class="form-control"
            v-model="formData.password"
            @blur="() => validatePassword(true)"
            @input="() => validatePassword(false)"
            placeholder="At least 8 chars incl. Aa1!"
          />
          <div v-if="errors.password" class="text-danger">
            {{ errors.password }}
          </div>
        </div>
      </div>

      <!-- 第二行：是否澳洲居民 / 性别 -->
      <div class="row mb-3">
        <div class="col">
          <label class="form-check">
            <input
              type="checkbox"
              class="form-check-input"
              v-model="formData.isAustralian"
            />
            <span class="form-check-label">Australian Resident?</span>
          </label>
        </div>

        <div class="col">
          <label for="gender" class="form-label">Gender</label>
          <select id="gender" class="form-control" v-model="formData.gender">
            <option value="" disabled>Select gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Non-binary</option>
            <option>Prefer not to say</option>
            <option>Other</option>
          </select>
        </div>
      </div>

      <!-- 第三行：Reason -->
      <div class="row mb-3">
        <div class="col-12">
          <label for="reason" class="form-label">Reason for joining</label>
          <textarea
            id="reason"
            class="form-control"
            rows="4"
            v-model="formData.reason"
            placeholder="Write a short reason..."
          ></textarea>
        </div>
      </div>

      <!-- 按钮 -->
      <div class="actions">
        <button type="submit" class="btn btn-primary">Submit</button>
        <button type="button" class="btn btn-secondary" @click="clearForm">
          Clear
        </button>
      </div>
    </form>

    <!-- PrimeVue DataTable -->
    <div v-if="submittedCards.length" class="mt-5">
      <DataTable :value="submittedCards" tableStyle="min-width: 60rem">
        <Column field="username" header="Username" />
        <Column field="password" header="Password" :body="maskPassword" />
        <Column field="isAustralian" header="Australian Resident" :body="boolTemplate" />
        <Column field="gender" header="Gender" />
        <Column field="reason" header="Reason" />
      </DataTable>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const formData = ref({
  username: '',
  password: '',
  isAustralian: false,
  reason: '',
  gender: ''
})

const submittedCards = ref([])

const errors = ref({
  username: null,
  password: null
})

// 用户名校验
const validateName = (blur) => {
  const name = formData.value.username || ''
  if (name.length < 3) {
    if (blur) errors.value.username = 'Name must be at least 3 characters'
  } else {
    errors.value.username = null
  }
}

// 密码校验
const validatePassword = (blur) => {
  const password = formData.value.password || ''
  const minLength = 8
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)

  if (password.length < minLength) {
    if (blur) errors.value.password = `Password must be at least ${minLength} characters long.`
  } else if (!hasUppercase) {
    if (blur) errors.value.password = 'Password must contain at least one uppercase letter.'
  } else if (!hasLowercase) {
    if (blur) errors.value.password = 'Password must contain at least one lowercase letter.'
  } else if (!hasNumber) {
    if (blur) errors.value.password = 'Password must contain at least one number.'
  } else if (!hasSpecialChar) {
    if (blur) errors.value.password = 'Password must contain at least one special character.'
  } else {
    errors.value.password = null
  }
}

// 提交
const submitForm = () => {
  validateName(true)
  validatePassword(true)
  if (!errors.value.username && !errors.value.password) {
    submittedCards.value.push({ ...formData.value })
    clearForm()
  }
}

// 清空
const clearForm = () => {
  formData.value = {
    username: '',
    password: '',
    isAustralian: false,
    reason: '',
    gender: ''
  }
  errors.value.username = null
  errors.value.password = null
}

// DataTable 自定义模板
const boolTemplate = (rowData) => {
  return rowData.isAustralian ? 'Yes' : 'No'
}

const maskPassword = (rowData) => {
  return '*'.repeat(rowData.password.length)
}
</script>

<style scoped>
.form { max-width: 900px; margin: auto; }
.actions { display: flex; gap: 12px; justify-content: center; margin-top: 8px; }
.btn { padding: 8px 16px; border-radius: 8px; cursor: pointer; }
.btn-primary { background: #3b6cf6; color: #fff; border: none; }
.btn-secondary { background: #7b838f; color: #fff; border: none; }
.text-danger { color: #c0342b; margin-top: 6px; }
</style>
