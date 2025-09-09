<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

const router = useRouter()
const displayName = ref('')

onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const snap = await getDoc(doc(db, 'users', user.uid))
      displayName.value = snap.exists() ? snap.data().fullName : user.email
    } else {
      displayName.value = ''
    }
  })
})

const goProfile = () => router.push('/profile')
const goLogin = () => router.push('/auth/firebase-login')
const logout = async () => {
  await signOut(auth)
  displayName.value = ''
  router.push('/')
}
</script>

<template>
  <div class="mw-app">
    <!-- 导航栏 -->
    <nav class="navbar navbar-expand-lg mw-nav sticky-top">
      <div class="container">
        <a class="navbar-brand" @click.prevent="router.push('/')">MindWell</a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div id="navbarContent" class="collapse navbar-collapse">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <a class="nav-link" @click.prevent="router.push('/')">Home</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" @click.prevent="router.push('/community')">Community</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" @click.prevent="router.push('/support')">Support</a>
            </li>
          </ul>

          <!-- 右上角区域 -->
          <div class="ms-auto d-flex align-items-center gap-2">
            <span
              v-if="displayName"
              class="fw-bold text-white"
              style="cursor:pointer"
              @click="goProfile"
            >
              Hello, {{ displayName }}
            </span>
            <Button
              v-if="!displayName"
              label="Login"
              size="small"
              @click="goLogin"
            />
            <Button
              v-else
              label="Logout"
              size="small"
              severity="secondary"
              @click="logout"
            />
          </div>
        </div>
      </div>
    </nav>

    <!-- 页面内容 -->
    <router-view />
  </div>
</template>

<style scoped>
.mw-app {
  background:#fff;
  min-height:100vh;
  display:flex;
  flex-direction:column;
}

.mw-nav {
  background:#000;
}
.mw-nav .nav-link,
.mw-nav .navbar-brand {
  color:#fff !important;
  font-weight:700;
}
.mw-nav .router-link-exact-active {
  border-bottom:2px solid #fff;
}

.navbar-toggler {
  border:1px solid #fff;
  color:#fff;
}
.navbar-toggler-icon {
  display:inline-block;
  width:1.5rem;
  height:1.5rem;
  background:#fff;
  mask: url('data:image/svg+xml;utf8,<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path stroke="black" stroke-width="2" d="M2 4h12M2 8h12M2 12h12"/></svg>') no-repeat center / contain;
}

.mw-collapsed {
  background:#000;
  color:#fff;
  border-bottom:1px solid rgba(255,255,255,.1);
}
.mw-collapsed .nav-link {
  color:#fff !important;
}

@media (min-width:1400px) {
  .container {
    max-width: 1320px;
  }
}
</style>


