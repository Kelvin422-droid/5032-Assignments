<template>
  <div id="app">
    <h1>Welcome to My Vue App</h1>
    <MyName />
    <JSON /> <!-- ✅ Insert JSON component -->
  </div>
</template>

<script>
import MyName from './MyName.vue'
import JSON from './Components/JSON.vue'

export default {
  name: 'App',
  components: {
    MyName,
    JSON  // ✅ Don't forget to register the component
  }
}
</script>


