<template>
  <div id="app">
    <h1>Welcome to My Vue App</h1>
    <MyName />
    <JSON /> <!-- ✅ 插入 JSON 组件 -->
  </div>
</template>

<script>
import MyName from './MyName.vue'
import JSON from './Components/JSON.vue'

export default {
  name: 'App',
  components: {
    MyName,
    JSON  // ✅ 别忘了注册组件
  }
}
</script>


