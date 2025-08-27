<template>
  <div class="mw-app">
    <!-- Top Nav (black) -->
    <nav class="navbar navbar-expand-lg mw-nav shadow-sm">
      <div class="container">
        <a class="navbar-brand fw-bold d-flex align-items-center gap-2" href="#">
          <span class="mw-logo">🌱</span> <span>MindWell</span>
        </a>
        <button class="navbar-toggler navbar-dark" type="button" data-bs-toggle="collapse" data-bs-target="#mwNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div id="mwNav" class="collapse navbar-collapse">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li class="nav-item"><a class="nav-link active" href="#">Home</a></li>
            <li class="nav-item"><a class="nav-link" href="#">Resources</a></li>
            <li class="nav-item"><a class="nav-link btn btn-sm mw-btn-outline" href="#">Support</a></li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- HERO + HOME DETAILS -->
    <section class="mw-hero">
      <div class="container mw-hero-inner">
        <div class="mw-hero-badge">Mental Health · Home</div>
        <h1 class="mw-hero-title">Support that meets you where you are</h1>
        <p class="mw-hero-sub">
          We offer a gentle intake process to help match you with resources—no judgment, just care.
        </p>

        <!-- Start now is always visible -->
        <button class="btn mw-btn-primary btn-lg" @click="startNow">Start now</button>
      </div>
    </section>

    <!-- Home page details / value props -->
    <section class="container py-5">
      <div class="row g-4">
        <div class="col-md-4">
          <div class="mw-home-card">
            <h5 class="mb-2">Confidential</h5>
            <p class="text-muted mb-0">Your information is handled privately and used only to connect you with support.</p>
          </div>
        </div>
        <div class="col-md-4">
          <div class="mw-home-card">
            <h5 class="mb-2">Simple steps</h5>
            <p class="text-muted mb-0">Answer a few questions—no lengthy forms. You can update it anytime.</p>
          </div>
        </div>
        <div class="col-md-4">
          <div class="mw-home-card">
            <h5 class="mb-2">Real help</h5>
            <p class="text-muted mb-0">We surface guidance, self-help tools, and support options relevant to you.</p>
          </div>
        </div>
      </div>
    </section>

    <main class="container py-4">
      <!-- INTAKE FORM (revealed after Start now) -->
      <section v-if="showForm" id="intakeForm" class="mb-4">
        <div class="text-center mb-4">
          <h2 class="mw-section-title">Intake form</h2>
          <p class="text-muted mw-section-sub">Tell us what you’re facing so we can help.</p>
        </div>

        <div class="row justify-content-center">
          <div class="col-lg-8">
            <div class="card mw-card shadow-sm">
              <div class="card-body p-4 p-md-5">
                <form @submit.prevent="submitForm" class="p-0">
                  <div class="row g-3 mb-2">
                    <div class="col-md-6">
                      <label for="username" class="form-label">Preferred Name</label>
                      <input
                        id="username"
                        type="text"
                        class="form-control mw-input"
                        v-model.trim="formData.username"
                        @blur="() => validateName(true)"
                        @input="() => validateName(false)"
                        placeholder="e.g., Alex"
                        required
                        :aria-invalid="!!errors.username"
                      />
                      <div v-if="errors.username" class="form-text text-danger">{{ errors.username }}</div>
                    </div>

                    <div class="col-md-6">
                      <label for="password" class="form-label">Portal Password</label>
                      <input
                        id="password"
                        type="password"
                        class="form-control mw-input"
                        v-model="formData.password"
                        @blur="() => validatePassword(true)"
                        @input="() => validatePassword(false)"
                        placeholder="At least 8 chars incl. Aa1!"
                        required
                        :aria-invalid="!!errors.password"
                      />
                      <div v-if="errors.password" class="form-text text-danger">{{ errors.password }}</div>
                    </div>
                  </div>

                  <div class="row g-3 mb-2 align-items-end">
                    <div class="col-md-6">
                      <div class="form-check mt-2">
                        <input id="resident" class="form-check-input" type="checkbox" v-model="formData.isAustralian" />
                        <label class="form-check-label" for="resident">Currently residing in Australia?</label>
                      </div>
                    </div>

                    <div class="col-md-6">
                      <label for="gender" class="form-label">Gender</label>
                      <select id="gender" class="form-select mw-input" v-model="formData.gender" required>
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
                    <label for="reason" class="form-label">What brings you here today?</label>
                    <textarea
                      id="reason"
                      class="form-control mw-input"
                      rows="4"
                      v-model="formData.reason"
                      placeholder="Briefly describe your goals or concerns (e.g., stress, anxiety, sleep)..."
                    ></textarea>
                  </div>

                  <!-- Submit is clearly visible -->
                  <div class="d-flex flex-wrap gap-2">
                    <button type="submit" class="btn mw-btn-primary">Submit</button>
                    <button type="button" class="btn mw-btn-ghost" @click="clearForm">Clear</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- RESULTS: show DataTable & Cards AFTER submit -->
      <section class="mt-4" v-if="submittedCards.length" id="results">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <h5 class="m-0 mw-section-title">Intake Records</h5>
          <span class="badge mw-badge">{{ submittedCards.length }} total</span>
        </div>

        <DataTable
          :value="submittedCards"
          dataKey="id"
          responsiveLayout="scroll"
          scrollable
          scrollHeight="400px"
          tableStyle="min-width: 40rem"
          class="mb-4 mw-table"
        >
          <template #header>
            <div class="px-2 py-1 fw-semibold text-center mw-table-header">Submitted Clients</div>
          </template>
          <Column field="username" header="Preferred Name" sortable />
          <Column header="Portal Password" :body="maskPassword" />
          <Column field="isAustralian" header="In Australia" :body="boolTemplate" />
          <Column field="gender" header="Gender" />
          <Column field="reason" header="Goals / Concerns" />
        </DataTable>

        <!-- Cards grid -->
        <div class="row g-4">
          <div v-for="u in submittedCards" :key="u.id" class="col-12 col-sm-6 col-lg-4">
            <div class="card h-100 mw-card shadow-sm">
              <div class="card-body">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <div class="mw-chip">Client</div>
                </div>
                <p class="mb-2"><span class="fw-semibold">Preferred Name:</span> {{ u.username }}</p>
                <p class="mb-2"><span class="fw-semibold">Portal Password:</span> {{ maskPassword(u) }}</p>
                <p class="mb-2"><span class="fw-semibold">In Australia:</span> {{ u.isAustralian ? 'Yes' : 'No' }}</p>
                <p class="mb-2"><span class="fw-semibold">Gender:</span> {{ u.gender || '-' }}</p>
                <p class="mb-0"><span class="fw-semibold">Goals / Concerns:</span> {{ u.reason || '-' }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="mw-footer">
      <div class="container d-flex flex-wrap gap-2 justify-content-between align-items-center">
        <div class="text-muted small">© {{ new Date().getFullYear() }} MindWell</div>
        <div class="d-flex gap-2">
          <a href="#" class="mw-link">Privacy</a>
          <a href="#" class="mw-link">Contact</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

/* ===== UI state ===== */
const showForm = ref(false)

/* ===== Form state ===== */
const formData = ref({
  username: '',
  password: '',
  isAustralian: false,
  reason: '',
  gender: ''
})

/* ===== Submitted records with stable ids ===== */
const submittedCards = ref([])
let seq = 0
const genId = () => `u_${Date.now()}_${seq++}`

/* ===== Validation errors ===== */
const errors = ref({ username: null, password: null })

/* ===== Validation ===== */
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

/* ===== Actions ===== */
const startNow = () => {
  showForm.value = true
  // Smooth scroll to the newly revealed form
  requestAnimationFrame(() => {
    document.getElementById('intakeForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

const submitForm = () => {
  validateName(true)
  validatePassword(true)
  if (!errors.value.username && !errors.value.password) {
    const payload = {
      id: genId(),
      username: formData.value.username.trim(),
      gender: (formData.value.gender || '').toString().toLowerCase(),
      isAustralian: formData.value.isAustralian,
      reason: formData.value.reason,
      passwordLen: (formData.value.password || '').length // do not store plaintext
    }
    submittedCards.value.push(payload)
    clearForm()
    // Scroll to results after first successful submit
    requestAnimationFrame(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  } else {
    if (errors.value.username) document.getElementById('username')?.focus()
    else if (errors.value.password) document.getElementById('password')?.focus()
  }
}

const clearForm = () => {
  formData.value = { username: '', password: '', isAustralian: false, reason: '', gender: '' }
  errors.value.username = null
  errors.value.password = null
}

/* ===== Helpers ===== */
const boolTemplate = (rowData) => (rowData.isAustralian ? 'Yes' : 'No')
const maskPassword = (rowData) => '•'.repeat(rowData.passwordLen || 0)
</script>

<style scoped>
/* ---- Design tokens ---- */
:root {
  --mw-card: #ffffff;
  --mw-text: #1f2a2e;
  --mw-muted: #6b7a80;
  --mw-primary: #2aa987;
  --mw-primary-600: #229274;
  --mw-primary-100: #e7f6f1;
  --mw-ring: rgba(42,169,135,0.35);
}

/* App background white */
.mw-app { background: #fff; color: var(--mw-text); min-height: 100vh; }

/* Black navigation bar */
.mw-nav { background: #000; color: #fff; }
.mw-nav .navbar-brand, .mw-nav .nav-link { color: #fff !important; }
.mw-nav .nav-link.active { font-weight: 600; border-bottom: 2px solid #fff; }
.navbar-toggler { border-color: rgba(255,255,255,.3); }
.navbar-toggler-icon { filter: invert(1); }

/* Hero & home details */
.mw-hero {
  background: linear-gradient(180deg, rgba(34,146,116,0.06), transparent);
  padding: 56px 0 24px;
}
.mw-hero-inner { max-width: 760px; }
.mw-hero-badge {
  display: inline-block; font-size: .85rem; color: var(--mw-primary-600);
  background: var(--mw-primary-100); padding: .35rem .6rem; border-radius: 999px; margin-bottom: .7rem;
}
.mw-hero-title { font-weight: 800; letter-spacing: -.02em; line-height: 1.1; font-size: clamp(2rem, 4.5vw, 3rem); margin: 0 0 .5rem; }
.mw-hero-sub { max-width: 56ch; color: var(--mw-muted); margin-bottom: 1.1rem; }
.mw-home-card { background: #fff; border: 1px solid #e6ecea; border-radius: 16px; padding: 1rem 1.25rem; height: 100%; }

/* Buttons — ensure visible */
.mw-btn-primary { background: var(--mw-primary); border-color: var(--mw-primary); color: #fff; }
.mw-btn-primary:hover { background: var(--mw-primary-600); border-color: var(--mw-primary-600); }
.mw-btn-outline { border: 1px solid var(--mw-primary); color: var(--mw-primary) !important; background: transparent; }
.mw-btn-ghost { background: transparent; color: var(--mw-primary); border: 1px solid var(--mw-primary); }
.mw-btn-ghost:hover { background: var(--mw-primary-100); }

/* Inputs & cards */
.mw-input:focus { border-color: var(--mw-primary); box-shadow: 0 0 0 .2rem var(--mw-ring); }
.mw-card { background: var(--mw-card); border: 1px solid #e6ecea; border-radius: 16px; }
.mw-chip { font-size: .75rem; background: var(--mw-primary-100); color: var(--mw-primary-600); border-radius: 999px; padding: .25rem .6rem; }

/* Section headings */
.mw-section-title { font-weight: 700; letter-spacing: -.01em; }
.mw-section-sub { max-width: 60ch; margin: 0 auto; }

/* Table refinements */
.mw-table :deep(.p-datatable-thead > tr > th) {
  background: #fff; border-bottom: 1px solid #e6ecea; color: #2b3336; font-weight: 600;
}
.mw-table-header { background: #fff; border: 1px solid #e6ecea; border-radius: 10px; }

/* Footer */
.mw-footer { background: #fff; border-top: 1px solid #e6ecea; padding: 20px 0; margin-top: 48px; }

/* Small screens */
@media (max-width: 575.98px) {
  :deep(.p-datatable) { max-width: 100%; font-size: 0.95rem; }
  :deep(.p-datatable-table) { min-width: 32rem !important; }
  .card-body { font-size: 0.95rem; }
}
</style>
