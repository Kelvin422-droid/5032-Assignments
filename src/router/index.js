// src/router/index.js
import { createRouter, createWebHashHistory } from 'vue-router'
import Register from '@/pages/Registration.vue'
import Profile from '@/pages/Profile.vue'
import AdminUsers from '@/pages/Administration.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'register', component: Register },
    { path: '/profile', name: 'profile', component: Profile, meta: { requiresAuth: true } },
    { path: '/admin/users', name: 'admin-users', component: AdminUsers, meta: { requiresAdmin: true } },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.currentUser) return { name: 'register' }
  if (to.meta.requiresAdmin && auth.currentUser?.role !== 'admin') return { name: 'register' }
  return true
})

export default router
