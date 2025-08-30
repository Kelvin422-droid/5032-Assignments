
import { createRouter, createWebHistory } from 'vue-router'


import Home from '@/pages/Home.vue'
import Community from '@/pages/Community.vue'
import Support from '@/pages/Support.vue'


import Registration from '@/pages/Registration.vue'
import Login from '@/pages/Login.vue'


import Profile from '@/pages/Profile.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/community', component: Community },
  { path: '/support', component: Support },

  
  { path: '/auth', redirect: '/auth/register' },
  { path: '/auth/register', component: Registration },
  { path: '/auth/login', component: Login },

  { path: '/profile', component: Profile },

  
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
