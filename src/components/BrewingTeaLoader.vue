<template>
  <div class="brewing-tea-loader">
    <div class="q-tea-container">
      <!-- 茶包 -->
      <div class="tea-bag">
        <div class="tea-bag-top"></div>
        <div class="tea-bag-body">
          <div class="tea-bag-face">
            <div class="tea-bag-eyes">
              <div class="tea-bag-eye"></div>
              <div class="tea-bag-eye"></div>
            </div>
            <div class="tea-bag-mouth"></div>
          </div>
        </div>
      </div>
      <!-- 茶杯 -->
      <div class="q-teacup">
        <div class="cup-body">
          <div class="cup-face">
            <div class="cup-eyes">
              <div class="cup-eye"></div>
              <div class="cup-eye"></div>
            </div>
            <div class="cup-mouth"></div>
          </div>
        </div>
        <div class="cup-handle"></div>
        <!-- 蒸汽效果 -->
        <div class="steam-group">
          <div class="steam" v-for="i in 3" :key="i" :style="{ animationDelay: `${i * 0.3}s` }"></div>
        </div>
        <!-- 水滴效果 -->
        <div class="droplets">
          <div class="droplet" v-for="i in 2" :key="i" :style="{ animationDelay: `${i * 1}s` }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Q萌版泡茶加载动画组件
</script>

<style scoped>
.brewing-tea-loader {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 200px;
}

.q-tea-container {
  position: relative;
  width: 150px;
  height: 180px;
}

/* 茶包样式 */
.tea-bag {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  animation: tea-bag-swing 2s ease-in-out infinite;
}

.tea-bag-top {
  width: 100%;
  height: 15px;
  background-color: #ffffff;
  border: 2px solid #28354e;
  border-bottom: none;
  border-radius: 15px 15px 0 0;
  position: relative;
}

.tea-bag-top::before {
  content: "";
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 15px;
  background-color: #28354e;
}

.tea-bag-body {
  width: 100%;
  height: 50px;
  background-color: #ffd3b6;
  border: 2px solid #28354e;
  border-radius: 0 0 10px 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.tea-bag-face {
  width: 80%;
  height: 60%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.tea-bag-eyes {
  display: flex;
  justify-content: space-between;
  width: 60%;
  margin-bottom: 5px;
}

.tea-bag-eye {
  width: 6px;
  height: 6px;
  background-color: #28354e;
  border-radius: 50%;
  animation: tea-bag-blink 3s ease-in-out infinite;
}

.tea-bag-mouth {
  width: 12px;
  height: 6px;
  background-color: #28354e;
  border-radius: 0 0 12px 12px;
}

/* 茶杯样式 */
.q-teacup {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
}

.cup-body {
  width: 100%;
  height: 80px;
  background-color: #a8d8ea;
  border: 3px solid #28354e;
  border-radius: 10px 10px 50% 50%;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.cup-handle {
  position: absolute;
  top: 20px;
  right: -25px;
  width: 35px;
  height: 35px;
  border: 3px solid #28354e;
  border-left: none;
  border-radius: 0 50% 50% 0;
}

.cup-face {
  width: 60%;
  height: 40%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.cup-eyes {
  display: flex;
  justify-content: space-between;
  width: 80%;
  margin-bottom: 8px;
}

.cup-eye {
  width: 10px;
  height: 10px;
  background-color: #28354e;
  border-radius: 50%;
  animation: cup-blink 4s ease-in-out infinite;
}

.cup-mouth {
  width: 20px;
  height: 10px;
  background-color: #ffaaa5;
  border-radius: 0 0 20px 20px;
  position: relative;
}

.cup-mouth::before {
  content: "";
  position: absolute;
  top: -3px;
  left: 50%;
  transform: translateX(-50%);
  width: 15px;
  height: 5px;
  background-color: #a8d8ea;
  border-radius: 0 0 15px 15px;
}

/* 蒸汽效果 */
.steam-group {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 40px;
}

.steam {
  position: absolute;
  width: 8px;
  height: 30px;
  background-color: rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  animation: steam-rise 2s ease-in-out infinite;
}

.steam:nth-child(1) {
  left: 15px;
}

.steam:nth-child(2) {
  left: 30px;
}

.steam:nth-child(3) {
  left: 45px;
}

/* 水滴效果 */
.droplets {
  position: absolute;
  top: 60px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 20px;
}

.droplet {
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: #a8d8ea;
  border: 1px solid #28354e;
  border-radius: 0 50% 50% 50%;
  transform: rotate(45deg);
  animation: droplet-fall 2s ease-in-out infinite;
}

.droplet:nth-child(1) {
  left: 15px;
}

.droplet:nth-child(2) {
  left: 35px;
}

/* 动画效果 */
@keyframes tea-bag-swing {
  0%, 100% {
    transform: translateX(-50%) rotate(-5deg);
  }
  50% {
    transform: translateX(-50%) rotate(5deg);
  }
}

@keyframes tea-bag-blink {
  0%, 90%, 100% {
    transform: scaleY(1);
  }
  95% {
    transform: scaleY(0.2);
  }
}

@keyframes cup-blink {
  0%, 95%, 100% {
    transform: scaleY(1);
  }
  98% {
    transform: scaleY(0.2);
  }
}

@keyframes steam-rise {
  0% {
    transform: translateY(0) scale(0.8);
    opacity: 0;
  }
  50% {
    transform: translateY(-20px) scale(1.2);
    opacity: 0.8;
  }
  100% {
    transform: translateY(-40px) scale(1);
    opacity: 0;
  }
}

@keyframes droplet-fall {
  0%, 80% {
    transform: translateY(0) rotate(45deg);
    opacity: 1;
  }
  100% {
    transform: translateY(15px) rotate(45deg);
    opacity: 0;
  }
}
</style>
