<template>
  <div id="app">
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container-fluid">
        <!-- 左侧品牌 -->
        <router-link class="navbar-brand" to="/">MindWell</router-link>

        <!-- 折叠按钮 -->
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNavDropdown"
          aria-controls="navbarNavDropdown"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <!-- 折叠区域 -->
        <div class="collapse navbar-collapse" id="navbarNavDropdown">
          <!-- 左侧菜单（保持原样） -->
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link class="nav-link" to="/">Home</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/community">Community</router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/support">Support</router-link>
            </li>
          </ul>

          <!-- 右侧区域 -->
          <ul class="navbar-nav">
            <!-- 仅 Admin 可见 -->
            <li v-if="isAuthed && isAdmin" class="nav-item">
              <router-link class="nav-link" to="/admin">Admin</router-link>
            </li>

            <!-- 未登录 -->
            <li v-if="!isAuthed" class="nav-item">
              <router-link class="nav-link" to="/auth/firebase-login">Sign in</router-link>
            </li>

            <!-- 已登录：保留下拉结构，只把标题改成 Hello, username -->
            <li v-else class="nav-item dropdown">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Hello, {{ displayName }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end">
                <li>
                <a class="dropdown-item" href="#" @click.prevent="goProfile">Profile</a>
                </li>
                <li>
                  <router-link class="dropdown-item" to="/support">Support</router-link>
                </li>
                <li><hr class="dropdown-divider" /></li>
                <li>
                  <a class="dropdown-item" href="#" @click.prevent="logout">Logout</a>
                </li>
              </ul>
            </li>
          </ul>
        </div>
        <!-- /collapse -->
      </div>
    </nav>

    <!-- 页面主体 -->
    <router-view />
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
    // 先清理旧的订阅
    if (stopUserDoc.value) { stopUserDoc.value(); stopUserDoc.value = null }

    if (!user) {
      isAuthed.value = false
      isAdmin.value = false
      displayName.value = ''
      return
    }

    isAuthed.value = true
    // 先用一个兜底的显示名（避免空白）
    displayName.value = user.displayName || emailLocal(user.email)

    // 判定管理员（看 users/{uid}.role）
    isAdmin.value = await resolveIsAdmin(user.uid)

    // 关键：订阅 users/{uid}，一拿到 username 就覆盖 Navbar 文案
    stopUserDoc.value = onSnapshot(doc(db, 'users', user.uid), async (snap) => {
      if (!snap.exists()) return
      const n = snap.data().username || snap.data().name || ''
      if (n && displayName.value !== n) {
        displayName.value = n
        // 顺手把 Auth 的 displayName 也补齐（以后直接拿得到）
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

// 点击头像名称跳个人资料
function goProfile() {
  router.push("/profile")
}

// 退出登录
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
