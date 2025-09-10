import { createRouter, createWebHistory } from 'vue-router'

import Home from '@/pages/Home.vue'
import Community from '@/pages/Community.vue'
import Support from '@/pages/Support.vue'
import Profile from '@/pages/Profile.vue'

// ✅ 正确导入（拼写修正）
import FirebaseSignIn from '@/views/FirebaseSignIn.vue'
import FirebaseRegister from '@/views/FirebaseRegister.vue'
import AdminDashboard from '@/pages/AdminDashboard.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/community', component: Community },
  { path: '/support', component: Support },

  // ✅ Profile 需要登录（可配合全局守卫）
  { path: '/profile', component: Profile, meta: { requiresAuth: true } },

  // ✅ Firebase 认证页面（建议加 guestOnly）
  { path: '/auth/firebase-login',    name: 'FireLogin',    component: FirebaseSignIn,  meta: { guestOnly: true } },
  { path: '/auth/firebase-register', name: 'FireRegister', component: FirebaseRegister, meta: { guestOnly: true } },
  { path: '/admin', name: 'AdminDashboard', component: AdminDashboard, meta: { requiresAdmin: true }},

  // ✅ 旧路径全部重定向到 Firebase 版本（防止残留链接/书签）
  { path: '/auth',          redirect: '/auth/firebase-login' },
  { path: '/auth/login',    redirect: '/auth/firebase-login' },
  { path: '/auth/register', redirect: '/auth/firebase-register' },
  

  // 404 兜底
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})

