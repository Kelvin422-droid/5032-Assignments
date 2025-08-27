// src/stores/auth.js
import { defineStore } from 'pinia'

const save = (k, v) => localStorage.setItem(k, JSON.stringify(v))
const load = (k, def) => JSON.parse(localStorage.getItem(k) || JSON.stringify(def))

export const useAuthStore = defineStore('auth', {
  state: () => ({
    currentUser: load('currentUser', null),
    users: load('users', []),
  }),
  getters: {
    isAdmin: (s) => s.currentUser?.role === 'admin',
  },
  actions: {
    seedAdminOnce() {
      // 方便演示：首次无用户时注入一个管理员
      if (!this.users.some(u => u.role === 'admin')) {
        const admin = {
          id: crypto.randomUUID(),
          role: 'admin',
          name: 'Admin',
          password: 'Admin#123',   // 仅演示；不在UI明文显示
          inAustralia: true,
          gender: 'other',
          goals: 'Manage users',
        }
        this.users.push(admin); save('users', this.users)
      }
    },
    register(payload, role='user') {
      const user = { id: crypto.randomUUID(), role, ...payload }
      this.users.push(user); save('users', this.users)
      this.currentUser = user; save('currentUser', this.currentUser)
    },
    login(name, password) {
      const user = this.users.find(u => u.name === name && u.password === password)
      if (!user) throw new Error('Invalid credentials')
      this.currentUser = user; save('currentUser', user)
    },
    logout() { this.currentUser = null; localStorage.removeItem('currentUser') },
    removeUser(id) {
      this.users = this.users.filter(u => u.id !== id); save('users', this.users)
    }
  }
})
