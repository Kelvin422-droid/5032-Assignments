// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

import Home from '@/pages/Home.vue'
import Community from '@/pages/Community.vue'
import Support from '@/pages/Support.vue'
import Profile from '@/pages/Profile.vue'

import FirebaseSignIn from '@/views/FirebaseSignIn.vue'
import FirebaseRegister from '@/views/FirebaseRegister.vue'
import AdminDashboard from '@/pages/AdminDashboard.vue'

// 🔐 C4：用 claims 优先，其次再回退到 Firestore 里的 users/roles/Admin
import { auth, db } from '@/main'
import { getIdTokenResult } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

const routes = [
  { path: '/', component: Home },
  { path: '/community', component: Community },
  { path: '/support', component: Support },

  { path: '/profile', component: Profile, meta: { requiresAuth: true } },

  { path: '/auth/firebase-login',    name: 'FireLogin',    component: FirebaseSignIn,  meta: { guestOnly: true } },
  { path: '/auth/firebase-register', name: 'FireRegister', component: FirebaseRegister, meta: { guestOnly: true } },

  { path: '/admin', name: 'AdminDashboard', component: AdminDashboard, meta: { requiresAdmin: true }},

  { path: '/auth',          redirect: '/auth/firebase-login' },
  { path: '/auth/login',    redirect: '/auth/firebase-login' },
  { path: '/auth/register', redirect: '/auth/firebase-register' },

  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

/** 判定是否管理员（优先 custom claims；回退 users/roles/Admin 三处任一命中即通过） */
async function isAdmin(user) {
  try {
    // 强刷一次，拿到最新 claims（比如刚被提权）
    await user.getIdToken(true)
    const { claims } = await getIdTokenResult(user)
    if (claims?.admin === true) return true
  } catch {}

  try {
    const u = await getDoc(doc(db, 'users', user.uid))
    if (u.exists() && (u.data().role === 'admin' || u.data().isAdmin === true)) return true
  } catch {}

  try {
    const r = await getDoc(doc(db, 'roles', user.uid))
    if (r.exists() && (r.data().role === 'admin' || r.data().isAdmin === true)) return true
  } catch {}

  try {
    const a = await getDoc(doc(db, 'Admin', user.uid))
    if (a.exists() && (a.data().role === 'admin' || a.data().isAdmin === true)) return true
  } catch {}

  return false
}

/** 全局守卫：guestOnly、requiresAuth、requiresAdmin */
router.beforeEach(async (to, from, next) => {
  const needAuth  = to.matched.some(r => r.meta?.requiresAuth)
  const needAdmin = to.matched.some(r => r.meta?.requiresAdmin)
  const guestOnly = to.matched.some(r => r.meta?.guestOnly)

  const user = auth.currentUser

  // 已登录访问 guestOnly（登录/注册）→ 回首页
  if (guestOnly && user) return next('/')

  // 不需要登录/管理员，直接放行
  if (!needAuth && !needAdmin) return next()

  // 需要登录
  if (!user) return next({ path: '/auth/firebase-login', query: { redirect: to.fullPath } })

  // 需要管理员
  if (needAdmin) {
    const ok = await isAdmin(user)
    return ok ? next() : next('/')
  }

  // 仅需要登录
  return next()
})

export default router


