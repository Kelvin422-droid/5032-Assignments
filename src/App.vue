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
            <!-- 仅 Admin 可见的 Admin 菜单（保持与原版样式一致） -->
            <li v-if="isAuthed && isAdmin" class="nav-item">
              <router-link class="nav-link" to="/admin">Admin</router-link>
            </li>

            <!-- 未登录：Sign in -->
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
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import { auth, db } from "@/main"
import { onAuthStateChanged, getIdTokenResult, signOut } from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"

const router = useRouter()

// 状态
const isAuthed = ref(false)
const isAdmin  = ref(false)
const displayName = ref("")
const loadingUser = ref(true)

// 工具：邮箱前缀兜底
const emailLocal = (email) => (email ? email.split("@")[0] : "")

// 读取 Firestore 的用户名
async function loadFirestoreUsername(uid) {
  try {
    const snap = await getDoc(doc(db, "users", uid))
    if (snap.exists()) {
      const d = snap.data()
      return d.username || d.name || ""
    }
  } catch (_) {}
  return ""
}

// 解析是否为管理员：支持 custom claims、users/{uid}.role、roles/{uid}.role

  async function resolveIsAdmin(user) {
  // 1) Custom Claims（若用 Admin SDK/云函数设置过 admin:true）
  try {
    await user.getIdToken(true) // 强制刷新，拿到最新 claims
    const { claims } = await getIdTokenResult(user)
    if (claims?.admin === true) return true
  } catch (e) {
    console.warn('claims check failed', e)
  }

  // 2) Firestore: users/{uid}.role === 'admin' 或 isAdmin === true
  try {
    const u = await getDoc(doc(db, 'users', user.uid))
    if (u.exists() && (u.data().role === 'admin' || u.data().isAdmin === true)) return true
  } catch (e) {
    console.warn('users role check failed', e)
  }

  // 3) Firestore: roles/{uid}.role === 'admin' 或 isAdmin === true
  try {
    const r = await getDoc(doc(db, 'roles', user.uid))
    if (r.exists() && (r.data().role === 'admin' || r.data().isAdmin === true)) return true
  } catch (e) {
    console.warn('roles check failed', e)
  }

  // 4) Firestore: Admin/{uid}.role === 'admin' 或 isAdmin === true
  try {
    const a = await getDoc(doc(db, 'Admin', user.uid))
    if (a.exists() && (a.data().role === 'admin' || a.data().isAdmin === true)) return true
  } catch (e) {
    console.warn('Admin collection check failed', e)
  }

  return false
}

// 载入登录用户显示名 + admin 状态
onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    loadingUser.value = true

    if (!user) {
      isAuthed.value = false
      isAdmin.value = false
      displayName.value = ""
      loadingUser.value = false
      return
    }

    isAuthed.value = true

    // 显示名优先级：auth.displayName → Firestore users/{uid}.username → email 前缀
    let name = user.displayName
    if (!name) name = await loadFirestoreUsername(user.uid)
    if (!name) name = emailLocal(user.email)
    displayName.value = name

    // 解析是否为 admin（决定是否显示 Admin 菜单）
    isAdmin.value = await resolveIsAdmin(user)

    loadingUser.value = false
  })
})

// 点击头像名称跳个人资料
function goProfile() {
  router.push("/profile")
}

// 退出登录
async function logout() {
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
