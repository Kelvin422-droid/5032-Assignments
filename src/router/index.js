// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

import Home from '@/pages/Home.vue'
import Community from '@/pages/Community.vue'
import Support from '@/pages/Support.vue'
import Profile from '@/pages/Profile.vue'
import EmailPage from '@/pages/EmailPage.vue'
import TablesPage from '@/pages/TablesPage.vue'
import MapPage from '@/pages/MapPage.vue'
import ApiDocs from '@/pages/ApiDocs.vue'
import FirebaseSignIn from '@/views/FirebaseSignIn.vue'
import FirebaseRegister from '@/views/FirebaseRegister.vue'
import AdminDashboard from '@/pages/AdminDashboard.vue'

//  C4
import { auth, db } from '@/main'
import { getIdTokenResult } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

const routes = [
  { path: '/', component: Home },
  { path: '/community', component: Community },
  { path: '/support', component: Support },

  { path: '/email', name: 'Email', component: EmailPage, meta: { requiresAuth: true } },
  { path: '/tables', name: 'Tables', component: TablesPage, meta: { requiresAuth: true } },
  { path: '/map', name: 'Map', component: MapPage, meta: { requiresAuth: true } },
  { path: '/api', name: 'ApiDocs', component: ApiDocs },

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


async function isAdmin(user) {
  try {
    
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


router.beforeEach(async (to, from, next) => {
  const needAuth  = to.matched.some(r => r.meta?.requiresAuth)
  const needAdmin = to.matched.some(r => r.meta?.requiresAdmin)
  const guestOnly = to.matched.some(r => r.meta?.guestOnly)

  const user = auth.currentUser

  
  if (guestOnly && user) return next('/')

  
  if (!needAuth && !needAdmin) return next()

  
  if (!user) return next({ path: '/auth/firebase-login', query: { redirect: to.fullPath } })

  
  if (needAdmin) {
    const ok = await isAdmin(user)
    return ok ? next() : next('/')
  }

 
  return next()
})

export default router


