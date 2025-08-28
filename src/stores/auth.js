import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  // 1) 从 localStorage 恢复
  const users = ref(JSON.parse(localStorage.getItem('users') || '[]'))
  const currentUser = ref(JSON.parse(localStorage.getItem('currentUser') || 'null'))

  // 2) 播种管理员：只在用户列表里没有 Admin 时插入，不修改 currentUser
  function seedAdminOnce() {
    const exists = users.value.some(u => u.role === 'admin' && u.name === 'Admin')
    if (!exists) {
      users.value.push({
        name: 'Admin',
        password: 'Admin#123',
        role: 'admin',
        gender: 'other',
        inAustralia: false,
        goals: ''
      })
    }
  }

  // 3) 注册：追加到 users，并把当前用户设为新用户
  function register(user, role = 'user') {
    const u = {
      name: user.name,
      password: user.password,          // demo: 真实项目不要存明文
      role,
      gender: user.gender ?? 'other',
      inAustralia: !!user.inAustralia,
      goals: user.goals ?? ''
    }
    users.value.push(u)
    currentUser.value = u               // 只在注册成功后切换 currentUser
  }

  // 可选：退出登录
  function logout() {
    currentUser.value = null
  }

  // 4) 持久化
  watch(users, v => localStorage.setItem('users', JSON.stringify(v)), { deep: true })
  watch(currentUser, v => localStorage.setItem('currentUser', JSON.stringify(v)))

  return { users, currentUser, seedAdminOnce, register, logout }
})

