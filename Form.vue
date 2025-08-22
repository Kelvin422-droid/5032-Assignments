<template>
  
  <div class="form">
    <h1>User Information Form / Credentials</h1>

    <form @submit.prevent="submitForm">
      <label for="username">Username:</label><br />
      <input id="username" v-model="formData.username" type="text" /><br />

      <label for="password">Password:</label><br />
      <input id="password" v-model="formData.password" type="password" /><br />

      <label for="isAustralian">Australian Resident?</label><br />
      <input id="isAustralian" v-model="formData.isAustralian" type="checkbox" /><br />

      <label for="reason">Reason For Joining:</label><br />
      <textarea id="reason" v-model="formData.reason" rows="3"></textarea><br />

      <label for="gender">Gender</label><br />
      <select id="gender" v-model="formData.gender">
        <option value="">Select…</option>
        <option value="female">Female</option>
        <option value="male">Male</option>
        <option value="other">Other</option>
      </select><br /><br />

      <button type="submit">Submit</button>
    </form>

    <!-- 6.2: 提交后渲染卡片 -->
    <div class="row mt-5" v-if="submittedCards.length">
      <div class="d-flex flex-wrap justify-content-start">
        <div
          v-for="(card, index) in submittedCards"
          :key="index"
          class="card m-2"
          style="width: 18rem;"
        >
          <div class="card-header">User Information</div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item">Username: {{ card.username }}</li>
            <li class="list-group-item">Password: {{ card.password }}</li>
            <li class="list-group-item">
              Australian Resident: {{ card.isAustralian ? 'Yes' : 'No' }}
            </li>
            <li class="list-group-item">Gender: {{ card.gender }}</li>
            <li class="list-group-item">Reason: {{ card.reason }}</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const formData = ref({
  username: '',
  password: '',
  isAustralian: false,
  reason: '',
  gender: ''
})

const submittedCards = ref([])

const submitForm = () => {
  submittedCards.value.push({ ...formData.value })
  // 可选：提交后清空
  formData.value = {
    username: '',
    password: '',
    isAustralian: false,
    reason: '',
    gender: ''
  }
}
</script>

<!-- 6.3: 卡片样式（无需真正装 Bootstrap，也能有基本样式） -->
<style scoped>
.card {
  border: 1px solid #ccc;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.card-header {
  background-color: #275fda;
  color: white;
  padding: 10px;
  border-radius: 10px 10px 0 0;
}
.list-group-item {
  padding: 10px;
}

/* 简单替代 Bootstrap 的排版类，避免未装 Bootstrap 时布局难看 */
.row { margin-top: 1rem; }
.d-flex { display: flex; }
.flex-wrap { flex-wrap: wrap; }
.justify-content-start { justify-content: flex-start; }
.m-2 { margin: 0.5rem; }
.mt-5 { margin-top: 3rem; }

.form { max-width: 420px; margin: auto; }
</style>
