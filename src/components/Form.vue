<template>
  <div>
    <!-- 顶部导航（可留可删） -->
    <nav class="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
      <div class="container">
        <a class="navbar-brand fw-bold" href="#">📚 Library</a>
        <div class="collapse navbar-collapse">
          <ul class="navbar-nav me-auto">
            <li class="nav-item"><a class="nav-link active" href="#">Home (Week 4)</a></li>
            <li class="nav-item"><a class="nav-link" href="#">About</a></li>
            <li class="nav-item"><a class="nav-link" href="#">Contact us</a></li>
          </ul>
        </div>
      </div>
    </nav>

    <main class="container py-5">
      <h2 class="text-center mb-4">🧾 W4. Library Registration Form</h2>
      <p class="text-center text-muted mb-5">
        This form includes validation. Registered users will appear in the DataTable and Cards below.
      </p>

      <!-- 表单 -->
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <form @submit.prevent="submitForm" class="p-3">
            <div class="row g-3 mb-2">
              <div class="col-md-6">
                <label for="username" class="form-label">Username</label>
                <input
                  id="username"
                  type="text"
                  class="form-control"
                  v-model.trim="formData.username"
                  @blur="() => validateName(true)"
                  @input="() => validateName(false)"
                  placeholder="Enter your username"
                />
                <div v-if="errors.username" class="form-text text-danger">{{ errors.username }}</div>
              </div>

              <div class="col-md-6">
                <label for="password" class="form-label">Password</label>
                <input
                  id="password"
                  type="password"
                  class="form-control"
                  v-model="formData.password"
                  @blur="() => validatePassword(true)"
                  @input="() => validatePassword(false)"
                  placeholder="At least 8 chars incl. Aa1!"
                />
                <div v-if="errors.password" class="form-text text-danger">{{ errors.password }}</div>
              </div>
            </div>

            <div class="row g-3 mb-2 align-items-end">
              <div class="col-md-6">
                <div class="form-check mt-2">
                  <input id="resident" class="form-check-input" type="checkbox" v-model="formData.isAustralian" />
                  <label class="form-check-label" for="resident">Australian Resident?</label>
                </div>
              </div>

              <div class="col-md-6">
                <label for="gender" class="form-label">Gender</label>
                <select id="gender" class="form-select" v-model="formData.gender">
                  <option value="" disabled>Select gender</option>
                  <option>male</option>
                  <option>female</option>
                  <option>non-binary</option>
                  <option>prefer not to say</option>
                  <option>other</option>
                </select>
              </div>
            </div>

            <div class="mb-3">
              <label for="reason" class="form-label">Reason for joining</label>
              <textarea
                id="reason"
                class="form-control"
                rows="4"
                v-model="formData.reason"
                placeholder="Write a short reason..."
              ></textarea>
            </div>

            <div class="d-flex gap-2 justify-content-center">
              <button type="submit" class="btn btn-primary">Submit</button>
              <button type="button" class="btn btn-secondary" @click="clearForm">Clear</button>
            </div>
          </form>
        </div>
      </div>

      <!-- PrimeVue DataTable（无预置数据，提交后才显示行） -->
      <section class="mt-5">
        <h5 class="mb-3">This is a Primevue Datatable.</h5>
        <DataTable :value="submittedCards" tableStyle="min-width: 60rem">
          <Column field="username" header="Username" />
          <Column field="password" header="Password" :body="maskPassword" />
          <Column field="isAustralian" header="Australian Resident" :body="boolTemplate" />
          <Column field="gender" header="Gender" />
          <Column field="reason" header="Reason" />
        </DataTable>
      </section>

      <!-- Bootstrap Cards（无预置数据，提交后出现） -->
      <section v-if="submittedCards.length" class="mt-4">
        <div class="row g-4">
          <div v-for="(u, idx) in submittedCards" :key="idx" class="col-12 col-md-6 col-lg-4">
            <div class="card h-100 shadow-sm">
              <div class="card-header bg-primary text-white fw-semibold">User Information</div>
              <div class="card-body">
                <p class="mb-2"><span class="fw-semibold">Username:</span> {{ u.username }}</p>
                <p class="mb-2"><span class="fw-semibold">Password:</span> {{ '•'.repeat(u.password?.length || 0) }}</p>
                <p class="mb-2">
                  <span class="fw-semibold">Australian Resident:</span> {{ u.isAustralian ? 'Yes' : 'No' }}
                </p>
                <p class="mb-2"><span class="fw-semibold">Gender:</span> {{ u.gender || '-' }}</p>
                <p class="mb-0"><span class="fw-semibold">Reason:</span> {{ u.reason || '-' }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

const formData = ref({
  username: '',
  password: '',
  isAustralian: false,
  reason: '',
  gender: ''
})

/** 不预置任何数据；提交后才会填充 */
const submittedCards = ref([])

const errors = ref({ username: null, password: null })

const validateName = (blur) => {
  const name = formData.value.username || ''
  if (name.length < 3) {
    if (blur) errors.value.username = 'Name must be at least 3 characters'
  } else {
    errors.value.username = null
  }
}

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

const submitForm = () => {
  validateName(true)
  validatePassword(true)
  if (!errors.value.username && !errors.value.password) {
    const payload = {
      ...formData.value,
      gender: (formData.value.gender || '').toString().toLowerCase()
    }
    submittedCards.value.push(payload)
    clearForm()
  }
}

const clearForm = () => {
  formData.value = { username: '', password: '', isAustralian: false, reason: '', gender: '' }
  errors.value.username = null
  errors.value.password = null
}

const boolTemplate = (rowData) => (rowData.isAustralian ? 'Yes' : 'No')
const maskPassword = (rowData) => '•'.repeat(rowData.password?.length || 0)
</script>

<style scoped>
main.container { max-width: 1100px; }
:deep(.p-datatable) { border-radius: 10px; overflow: hidden; }
.card { border: 1px solid #e9ecef; border-radius: 12px; }
.card-header { border-top-left-radius: 12px !important; border-top-right-radius: 12px !important; }
button.btn { border-radius: 8px; padding: 0.5rem 1rem; }
</style>
