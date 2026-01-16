<template>
  <div class="loader">
    <div></div>
    <div></div>
    <div></div>
    <div></div>
  </div>
</template>

<script setup>
// 加载动画组件
</script>

<style scoped>
.loader {
  width: 200px;
  height: 200px;
  /* 相对定位 */
  position: relative;
  margin: 0 auto;
}

.loader div {
  border-width: 5px;
  border-style: solid;
  border-left-color: var(--primary-color);
  border-right-color: var(--primary-color);
  border-top-color: transparent;
  border-bottom-color: transparent;
  border-radius: 50%;
  /* 绝对定位 */
  position: absolute;
  /* 执行动画：动画名 时长 慢速开始然后变快然后慢速结束 无限次播放 */
  animation: spin 2s ease infinite;
}

/* 为每一个圆环设置大小、定位、动画延迟时间 */
.loader div:nth-child(1) {
  width: 50px;
  height: 50px;
  left: 70px;
  top: 70px;
}

.loader div:nth-child(2) {
  width: 70px;
  height: 70px;
  left: 60px;
  top: 60px;
  /* 动画延迟时间 */
  animation-delay: 0.1s;
}

.loader div:nth-child(3) {
  width: 90px;
  height: 90px;
  left: 50px;
  top: 50px;
  animation-delay: 0.2s;
}

.loader div:nth-child(4) {
  width: 110px;
  height: 110px;
  left: 40px;
  top: 40px;
  animation-delay: 0.3s;
}

/* 定义动画 */
@keyframes spin {
  50% {
    transform: rotate(180deg);
  }
  100% {
    transform: rotate(0);
  }
}
</style>