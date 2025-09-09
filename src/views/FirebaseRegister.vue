<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '@/main'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'

// 路由
const router = useRouter()

// 表单字段
const fullName = ref('')
const age = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

// UI 状态
const err = ref('')
const loading = ref(false)

// 密码强度校验
const passwordRulesOk = () => {
  const v = password.value || ''
  const hasLen = v.length >= 8
  const hasUpper = /[A-Z]/.test(v)
  const hasLower = /[a-z]/.test(v)
  const hasDigit = /\d/.test(v)
  return { hasLen, hasUpper, hasLower, hasDigit }
}

const validate = () => {
  err.value = ''

  if (!fullName.value.trim()) { err.value = 'Full name is required.'; return false }
  if (!/^\S+@\S+\.\S+$/.test(email.value)) { err.value = 'Invalid email format.'; return false }

  const { hasLen, hasUpper, hasLower, hasDigit } = passwordRulesOk()
  if (!hasLen || !hasUpper || !hasLower || !hasDigit) {
    err.value = 'Your password should be no less than 8 characters and contain uppercase, lowercase and a number.'
    return false
  }

  if (password.value !== confirmPassword.value) {
    err.value = 'Passwords do not match.'
    return false
  }

  if (!age.value || isNaN(age.value) || Number(age.value) < 10) {
    err.value = 'Please enter a valid age (10+).'
    return false
  }

  return true
}

// 提交
const register = async () => {
  if (!validate()) return

  try {
    loading.value = true

    // 创建账号
    const cred = await createUserWithEmailAndPassword(auth, email.value, password.value)

    // 保存用户资料
    await setDoc(doc(db, 'users', cred.user.uid), {
      email: email.value,
      fullName: fullName.value,
      age: Number(age.value),
      createdAt: serverTimestamp()
    }, { merge: true })

    // 默认角色
    await setDoc(doc(db, 'roles', cred.user.uid), {
      role: 'user',
      updatedAt: serverTimestamp()
    }, { merge: true })

    // 成功后跳转到 Firebase 登录
    router.push('/auth/firebase-login')
  } catch (e) {
    // 显示 Firebase 的错误信息更直观（也可以自定义文案）
    err.value = e?.message || 'Register failed.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <!-- 注意：这里用 submit 事件，Button 必须 type="submit" -->
  <form class="container py-5" @submit.prevent="register" novalidate>
    <h2 class="fw-bold mb-4">Sign Up</h2>

    <input v-model.trim="fullName" class="form-control mb-3" placeholder="Full name" />

    <input v-model="age" type="number" class="form-control mb-3" placeholder="Age" />

    <input v-model.trim="email" type="email" class="form-control mb-3" placeholder="Email" />

    <input v-model="password" type="password" class="form-control mb-2" placeholder="Password" />
    <!-- 密码规则提示 -->
    <ul class="small text-muted mb-2 ps-3">
      <li :class="{'text-success': passwordRulesOk().hasLen}">≥ 8 characters</li>
      <li :class="{'text-success': passwordRulesOk().hasUpper}">at least 1 uppercase letter</li>
      <li :class="{'text-success': passwordRulesOk().hasLower}">at least 1 lowercase letter</li>
      <li :class="{'text-success': passwordRulesOk().hasDigit}">at least 1 number</li>
    </ul>

    <input v-model="confirmPassword" type="password" class="form-control mb-3" placeholder="Confirm password" />

    <!-- 错误提示区 -->
    <p v-if="err" class="text-danger small mb-3">{{ err }}</p>

    <!-- 这里很关键：type="submit" 才会触发 form 的 @submit -->
    <Button type="submit" :disabled="loading" label="Register" />
  </form>
</template>


