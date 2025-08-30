import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  
  const users = ref(JSON.parse(localStorage.getItem('users') || '[]'))
  const currentUser = ref(JSON.parse(localStorage.getItem('currentUser') || 'null'))

  
  function seedAdminOnce() {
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

  
  function register(user, role = 'user') {
   
    if (users.value.find(u => u.name === user.name)) {
      throw new Error('User already exists')
    }

    const u = {
      name: user.name,
      password: user.password,
      role,
      gender: user.gender ?? 'other',
      inAustralia: !!user.inAustralia,
      goals: user.goals ?? ''
    }
    users.value.push(u)
    currentUser.value = u
  }

  
  function login(name, password) {
    const found = users.value.find(u => u.name === name && u.password === password)
    if (!found) {
      throw new Error('Invalid credentials')
    }
    currentUser.value = found
  }

  
  function logout() {
    currentUser.value = null
  }

  
  watch(users, v => localStorage.setItem('users', JSON.stringify(v)), { deep: true })
  watch(currentUser, v => localStorage.setItem('currentUser', JSON.stringify(v)))

  return { users, currentUser, seedAdminOnce, register, login, logout }
})
