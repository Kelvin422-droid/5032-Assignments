<template>
  <div class="container">
    <header class="d-flex justify-content-center py-3">
      <ul class="nav nav-pills">
        <li class="nav-item">
          <router-link to="/" class="nav-link" active-class="active" aria-current="page">
            Home
          </router-link>
        </li>

        <li class="nav-item">
          <router-link to="/about" class="nav-link" active-class="active">
            About
          </router-link>
        </li>

        <li class="nav-item">
          <router-link to="/login" class="nav-link" active-class="active">
            Login
          </router-link>
        </li>

        <li class="nav-item">
          <router-link :to="{ name: 'FireLogin' }" class="nav-link" active-class="active">
            Firebase Login
          </router-link>
        </li>
      </ul>
    </header>
  </div>
</template>

<script>
export default {
  name: "BHeader"
}
</script>

<style scoped>
.nav-link.active {
  background-color: #42b983; 
  color: white;
}
</style>
