// src/stores/auth.js
import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const LS_USERS = 'users'
const LS_CURRENT = 'currentUser'

export const useAuthStore = defineStore('auth', () => {
  
  const users = ref([])
  const currentUser = ref(null)

  function loadFromLS () {
    try {
      const uRaw = localStorage.getItem(LS_USERS)
      users.value = uRaw ? JSON.parse(uRaw) : []
    } catch { users.value = [] }

    try {
      const cRaw = localStorage.getItem(LS_CURRENT)
      currentUser.value = cRaw ? JSON.parse(cRaw) : null
    } catch { currentUser.value = null }
  }

  
  function seedAdminOnce () {
    const exists = users.value.some(u => u.role === 'admin' && u.name === 'Admin')
    if (!exists) {
      users.value.push({
        name: 'Admin',
        password: 'Admin#123',      
        role: 'admin',
        gender: 'other',
        inAustralia: false,
        goals: 'Default system administrator'
      })
    }
  }

  
  function init () {
    loadFromLS()
    seedAdminOnce()
  }

  
  function register (user, role = 'user') {
    const name = (user.name || '').trim()
    if (!name) throw new Error('Name is required')

   
    if (users.value.find(u => u.name === name)) {
      throw new Error('User already exists')
    }

    const u = {
      name,
      password: user.password,
      role,
      gender: user.gender ?? 'other',
      inAustralia: !!user.inAustralia,
      goals: user.goals ?? ''
    }
    users.value.push(u)
    currentUser.value = u
  }

  
  function login ({ name, password }) {
    const n = (name || '').trim()
    const p = password || ''

    const found = users.value.find(u => u.name === n && u.password === p)
    if (!found) {
      throw new Error('Invalid credentials')
    }
    currentUser.value = found
  }


  function logout () {
    currentUser.value = null
  }

 
  watch(users, v => localStorage.setItem(LS_USERS, JSON.stringify(v)), { deep: true })
  watch(currentUser, v => localStorage.setItem(LS_CURRENT, JSON.stringify(v)))

  
  return { users, currentUser, init, seedAdminOnce, register, login, logout }
})
