<template>
  <div id="app">
    <!-- Skip to main content link for screen readers -->
    <a class="skip-link" href="#main-content">Skip to main content</a>
    
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark" role="navigation" aria-label="Main navigation">
      <div class="container-fluid">
        <!-- Brand/Logo -->
        <router-link class="navbar-brand" to="/" aria-label="MindWell - Home">MindWell</router-link>

        <!-- Mobile menu toggle -->
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNavDropdown"
          aria-controls="navbarNavDropdown"
          aria-expanded="false"
          aria-label="Toggle navigation menu"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- Navigation menu -->
        <div class="collapse navbar-collapse" id="navbarNavDropdown">
          <!-- Main navigation links -->
          <ul class="navbar-nav me-auto mb-2 mb-lg-0" role="menubar">
            <li class="nav-item" role="none">
              <router-link class="nav-link" to="/" role="menuitem">Home</router-link>
            </li>
            <li class="nav-item" role="none">
              <router-link class="nav-link" to="/community" role="menuitem">Community</router-link>
            </li>
            <li class="nav-item" role="none">
              <router-link class="nav-link" to="/support" role="menuitem">Support</router-link>
            </li>
            <li class="nav-item" role="none">
              <router-link class="nav-link" to="/email" role="menuitem">Email</router-link>
            </li>
            <li class="nav-item" role="none">
              <router-link class="nav-link" to="/tables" role="menuitem">Tables</router-link>
            </li>
            <li class="nav-item" role="none">
              <router-link class="nav-link" to="/map" role="menuitem">Map</router-link>
            </li>
            <li class="nav-item" role="none">
              <router-link class="nav-link" to="/api" role="menuitem">API</router-link>
            </li>
          </ul>

          <!-- User menu -->
          <ul class="navbar-nav" role="menubar">
            <!-- Admin link (only visible to admins) -->
            <li v-if="isAuthed && isAdmin" class="nav-item" role="none">
              <router-link class="nav-link" to="/admin" role="menuitem" aria-label="Admin dashboard">Admin</router-link>
            </li>

            <!-- Sign in link (only visible when not authenticated) -->
            <li v-if="!isAuthed" class="nav-item" role="none">
              <router-link class="nav-link" to="/auth/firebase-login" role="menuitem">Sign in</router-link>
            </li>

            <!-- User dropdown (only visible when authenticated) -->
            <li v-else class="nav-item dropdown" role="none">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                :aria-label="'User menu for ' + displayName"
                id="user-dropdown"
              >
                Hello, {{ displayName }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="user-dropdown" role="menu">
                <li role="none">
                  <a class="dropdown-item" href="#" @click.prevent="goProfile" role="menuitem">Profile</a>
                </li>
                <li role="none">
                  <router-link class="dropdown-item" to="/support" role="menuitem">Support</router-link>
                </li>
                <li role="separator"><hr class="dropdown-divider" /></li>
                <li role="none">
                  <a class="dropdown-item" href="#" @click.prevent="logout" role="menuitem">Logout</a>
                </li>
              </ul>
            </li>
          </ul>
        </div>
        <!-- /collapse -->
      </div>
    </nav>

    <!-- Main content area -->
    <main id="main-content" role="main" tabindex="-1">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { onAuthStateChanged, signOut, updateProfile } from 'firebase/auth'
import { doc, getDoc, onSnapshot } from 'firebase/firestore'

const router = useRouter()
const isAuthed = ref(false)
const isAdmin  = ref(false)
const displayName = ref('')
const stopUserDoc = ref(null)

const emailLocal = (email) => (email ? email.split('@')[0] : '')

async function resolveIsAdmin(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() && snap.data().role === 'admin'
}

onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    
    if (stopUserDoc.value) { stopUserDoc.value(); stopUserDoc.value = null }

    if (!user) {
      isAuthed.value = false
      isAdmin.value = false
      displayName.value = ''
      return
    }

    isAuthed.value = true
    
    displayName.value = user.displayName || emailLocal(user.email)

   
    isAdmin.value = await resolveIsAdmin(user.uid)

    
    stopUserDoc.value = onSnapshot(doc(db, 'users', user.uid), async (snap) => {
      if (!snap.exists()) return
      const n = snap.data().username || snap.data().name || ''
      if (n && displayName.value !== n) {
        displayName.value = n
        
        if (!auth.currentUser?.displayName) {
          try { await updateProfile(auth.currentUser, { displayName: n }) } catch {}
        }
      }
    })
  })
})

onBeforeUnmount(() => {
  if (stopUserDoc.value) stopUserDoc.value()
})


function goProfile() {
  router.push("/profile")
}


async function logout() {
  try { await signOut(auth) } finally { router.push("/") }
}
</script>








<style scoped>
.mw-app {
  background: #fff;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.mw-nav {
  background: #000;
}
.mw-nav .nav-link,
.mw-nav .navbar-brand {
  color: #fff !important;
  font-weight: 700;
}
.mw-nav .router-link-exact-active {
  border-bottom: 2px solid #fff;
}

.navbar-toggler {
  border: 1px solid #fff;
  color: #fff;
}
.navbar-toggler-icon {
  display: inline-block;
  width: 1.5rem;
  height: 1.5rem;
  background: #fff;
  mask: url('data:image/svg+xml;utf8,<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path stroke="black" stroke-width="2" d="M2 4h12M2 8h12M2 12h12"/></svg>')
    no-repeat center / contain;
}

.mw-collapsed {
  background: #000;
  color: #fff;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.mw-collapsed .nav-link {
  color: #fff !important;
}
</style>
