<template>
  <div class="mw-app">
    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg mw-nav">
      <div class="container">
        <RouterLink class="navbar-brand" to="/">MindWell</RouterLink>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <RouterLink class="nav-link" to="/">Home</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/community">Community</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/support">Support</RouterLink>
            </li>

            <!-- ✅ 只有 admin 才能看到 Admin -->
            <li v-if="userRole === 'admin'" class="nav-item">
              <RouterLink class="nav-link" to="/admin">Admin</RouterLink>
            </li>
          </ul>

          <!-- ✅ 右上角显示用户信息 -->
          <ul class="navbar-nav">
            <li v-if="user" class="nav-item dropdown">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
              >
                Hello, {{ displayName }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end">
                <li>
                  <RouterLink class="dropdown-item" to="/profile">Profile</RouterLink>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <button class="dropdown-item text-danger" @click="logout">
                    Logout
                  </button>
                </li>
              </ul>
            </li>

            <!-- 未登录时 -->
            <li v-else class="nav-item">
              <RouterLink class="nav-link" to="/auth/firebase-login">Login</RouterLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <!-- 页面内容 -->
    <main class="flex-grow-1">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { RouterLink, RouterView, useRouter } from "vue-router"
import { auth, db } from "@/main"
import { onAuthStateChanged, signOut } from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"

const user = ref(null)
const displayName = ref("")
const userRole = ref("user") // 默认普通用户
const router = useRouter()

// 监听登录状态
onMounted(() => {
  onAuthStateChanged(auth, async (currentUser) => {
    if (currentUser) {
      user.value = currentUser
      displayName.value = currentUser.displayName || currentUser.email.split("@")[0]

      // 🔑 检查是否是 Admin
      const adminRef = doc(db, "Admin", currentUser.uid)
      const adminSnap = await getDoc(adminRef)
      if (adminSnap.exists() && adminSnap.data().role === "admin") {
        userRole.value = "admin"
      } else {
        userRole.value = "user"
      }
    } else {
      user.value = null
      displayName.value = ""
      userRole.value = "user"
    }
  })
})

// 登出
const logout = async () => {
  await signOut(auth)
  router.push("/")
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
