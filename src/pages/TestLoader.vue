<template>
  <div class="test-container">
    <h1>测试加载动画</h1>
    <BrewingTeaLoader />
  </div>
</template>

<script setup>
import BrewingTeaLoader from '../components/BrewingTeaLoader.vue'
</script>

<style scoped>
.test-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--light-bg);
}

h1 {
  font-size: 2rem;
  color: #28354e;
  margin-bottom: 30px;
}
</style>
