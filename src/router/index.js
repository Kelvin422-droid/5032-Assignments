import { createRouter, createWebHashHistory } from 'vue-router'

import Home from '@/pages/Home.vue'
import Community from '@/pages/Community.vue'
import Support from '@/pages/Support.vue'
import Registration from '@/pages/Registration.vue'
import Profile from '@/pages/Profile.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/community', name: 'community', component: Community },
    { path: '/support', name: 'support', component: Support },
    { path: '/auth', name: 'auth', component: Registration }, // 仅注册
    { path: '/profile', name: 'profile', component: Profile },
  ],
})

// 进入 profile 前要求已注册
router.beforeEach((to) => {
  if (to.path === '/profile') {
    const auth = useAuthStore()
    if (!auth.currentUser) return '/auth'
  }
})

export default router

