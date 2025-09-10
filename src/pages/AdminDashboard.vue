<template>
  <div class="container mt-5">
    <h2 class="mb-4">Admin Dashboard</h2>
    <p>Manage users and view their information.</p>

    <div class="row">
      <div v-for="u in users" :key="u.id" class="col-md-4 mb-3">
        <div class="card shadow-sm p-3">
          <h5>{{ u.username || "No name" }}</h5>
          <p><b>Email:</b> {{ u.email }}</p>
          <p><b>Role:</b> {{ u.role }}</p>
          <p><b>Gender:</b> {{ u.gender }}</p>
          <p><b>In Australia:</b> {{ u.inAustralia ? "Yes" : "No" }}</p>
          <p><b>Goals:</b> {{ u.goals }}</p>
          <button class="btn btn-sm btn-danger mt-2" @click="deleteUser(u.id)">Delete</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { db } from "@/main"
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore"

const users = ref([])

// 实时监听 users 集合
onMounted(() => {
  const q = collection(db, "users")
  onSnapshot(q, (querySnapshot) => {
    users.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  })
})

// 删除用户
const deleteUser = async (id) => {
  if (confirm("Are you sure you want to delete this user?")) {
    await deleteDoc(doc(db, "users", id))
  }
}
</script>


