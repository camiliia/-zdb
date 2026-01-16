<template>
  <div class="treadmill-container">
    <div class="treadmill-progress">
      <div class="treadmill-track">
        <div class="track-edge" :class="{ 'running': isRunning }"></div>
        <!-- 跑步机中间进度条 -->
        <div class="track-center"></div>
        
        <!-- 卡通形象 -->
        <div class="papa-runner" :class="{ 'sleeping': isSleeping, 'backward': isRunning && transitionDirection === 'backward' }" :style="{ left: runnerLeftPosition }">
          <div class="papa-body">
            <div class="papa-eyes"></div>
            <div class="papa-mouth" :class="{ 'smile': isRunning }"></div>
            <!-- 浅黄色围兜 -->
            <div class="papa-bib">
              <div class="bib-main"></div>
              <div class="bib-lace top"></div>
            </div>
          </div>
          <!-- 睡觉的zzz -->
          <div v-if="isSleeping" class="zzz">Z</div>
          <!-- 手 -->
          <div class="hand left"></div>
          <div class="hand right"></div>
          <!-- 腿 -->
          <div class="leg left"></div>
          <div class="leg right"></div>
        </div>
        
        <!-- 呼吸泡泡 -->
        <div v-if="isSleeping" class="bubble-container">
          <div class="bubble"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, defineProps } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

// 接收props
const props = defineProps({
  progress: {
    type: Number,
    default: 0
  },
  questionType: {
    type: String,
    default: 'single'
  }
})

// 状态管理
const previousProgress = ref(0)
const isTransitioning = ref(false)
const transitionDirection = ref('forward') // forward 或 backward
const currentState = ref('running') // running 或 sleeping

// 计算当前使用的进度和问题类型
const currentProgress = computed(() => {
  // 优先使用props传递的值，如果没有则使用store中的值
  return props.progress || store.state.treadmill.progress || 0
})

const currentQuestionType = computed(() => {
  // 优先使用props传递的值，如果没有则使用store中的值
  return props.questionType || store.state.treadmill.questionType || 'single'
})

// 计算目标状态
const targetIsSleeping = computed(() => currentQuestionType.value === 'multiple')
const targetIsRunning = computed(() => currentQuestionType.value === 'single')

// 计算当前显示的状态（包括过渡状态）
const isSleeping = computed(() => currentState.value === 'sleeping')
const isRunning = computed(() => currentState.value === 'running')

// 计算跑步位置 (根据进度动态调整)
const runnerLeftPosition = computed(() => {
  // 基础位置 + (进度百分比 * 可用空间)
  // 可用空间 = 容器宽度 - 卡通宽度 - 边缘空间
  return `calc(10px + (${currentProgress.value}% * 0.9))` // 0.9 是容器宽度的可用比例，更贴近进度条
})

// 监听进度变化，判断是前进还是后退
watch(
  currentProgress,
  (newProgress, oldProgress) => {
    previousProgress.value = oldProgress
    transitionDirection.value = newProgress > oldProgress ? 'forward' : 'backward'
  }
)

// 监听目标状态变化，添加过渡效果
watch(
  [targetIsSleeping, targetIsRunning],
  ([newIsSleeping, newIsRunning]) => {
    if (newIsSleeping && currentState.value !== 'sleeping') {
      // 从跑步到睡觉，需要先趴下
      currentState.value = 'sleeping'
    } else if (newIsRunning && currentState.value !== 'running') {
      // 从睡觉到跑步，需要先起身
      currentState.value = 'running'
    }
  },
  { immediate: true } // 立即执行一次，确保初始状态正确
)
</script>

<style scoped>
/* 跑步机容器 */
.treadmill-container {
  width: 100%;
  height: 60px;
  margin-bottom: 15px;
  position: relative;
  overflow: hidden;
}

/* 跑步机进度条 */
.treadmill-progress {
  width: 100%;
  height: 40px;
  background-color: transparent;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  border: none;
}

/* 跑步机轨道 */
.treadmill-track {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

/* 传送带 */
.track-belt {
  position: absolute;
  bottom: 8px;
  left: 0;
  width: 100%;
  height: 15px;
  background-color: #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

/* 跑步机边缘 */
.track-edge {
  position: absolute;
  bottom: 5px;
  left: 0;
  width: 100%;
  height: 12px;
  border-radius: 6px;
  overflow: hidden;
  background-image: repeating-linear-gradient(
    90deg,
    transparent 0px,
    transparent 10px,
    rgba(0, 0, 0, 0.1) 10px,
    rgba(0, 0, 0, 0.1) 12px
  );
}

/* 跑步机边缘旋转动画 */
.track-edge.running {
  animation: edge-rotate 0.6s linear infinite;
}

/* 跑步机中间进度条 */
.track-center {
  position: absolute;
  bottom: 8px;
  left: 2px;
  right: 2px;
  height: 6px;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 3px;
  z-index: 1;
}

/* 边缘旋转动画 */
@keyframes edge-rotate {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: -12px 0;
  }
}

/* 卡通跑步者 */
.papa-runner {
  position: absolute;
  bottom: 12px;
  left: 10px;
  width: 24px;
  height: 24px;
  transform: rotate(0deg) scale(1);
  transition: all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 睡觉状态 */
.papa-runner.sleeping {
  bottom: 15px;
  transform: rotate(-10deg) scale(1.1);
  animation: breathe 2s ease-in-out infinite;
  transition: all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 身体 - 简单的圆形 */
.papa-body {
  width: 24px;
  height: 24px;
  background-color: #ffd166;
  border-radius: 50%;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 2;
}

/* 浅黄色围兜 */
.papa-bib {
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 18px;
  height: 10px;
  z-index: 5;
}

/* 围兜主体 - 下半圆 */
.papa-bib .bib-main {
  position: absolute;
  top: 2px;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 6px;
  background-color: #fffde7;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* 围兜系带 - 细细的横着的 */
.papa-bib .bib-lace.top {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 1px;
  background-color: #fffde7;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* 眼睛 */
.papa-eyes {
  position: relative;
  width: 12px;
  height: 3px;
  margin-bottom: 2px;
  transition: all 1.2s ease;
}

.papa-eyes::before,
.papa-eyes::after {
  content: '';
  position: absolute;
  top: 0;
  width: 3px;
  height: 3px;
  background-color: #333;
  border-radius: 50%;
  transition: all 0.8s ease;
}

.papa-eyes::before {
  left: 0;
}

.papa-eyes::after {
  right: 0;
}

/* 睡觉状态下的眼睛 */
.papa-runner.sleeping .papa-eyes::before,
.papa-runner.sleeping .papa-eyes::after {
  height: 1px;
  border-radius: 1px;
  top: 1px;
}

/* 嘴巴 */
.papa-mouth {
  width: 8px;
  height: 2px;
  background-color: #ff69b4;
  border-radius: 0 0 4px 4px;
  transform: scaleY(0.8);
  transition: all 0.8s ease;
  z-index: 3;
}

/* 微笑（跑步时） */
.papa-mouth.smile {
  width: 8px;
  height: 2px;
  background-color: #ff69b4;
  border-radius: 0 0 4px 4px;
  transform: scaleY(0.8);
  z-index: 3;
}

/* ZZZ */
.zzz {
  position: absolute;
  top: -12px;
  left: 18px;
  font-size: 8px;
  font-weight: bold;
  color: #333;
  opacity: 0.8;
  animation: float 2s ease-in-out infinite;
}

/* 睡觉状态下的嘴巴 */
.papa-runner.sleeping .papa-mouth {
  width: 8px;
  height: 2px;
  background-color: #ff69b4;
  border-radius: 0 0 4px 4px;
  transform: scaleY(0.8);
  z-index: 3;
}

/* 手 */
.hand {
  position: absolute;
  top: 8px;
  width: 3px;
  height: 10px;
  background-color: #ffd166;
  border-radius: 2px;
  transition: all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
  z-index: 1;
}

.hand.left {
  left: 0;
  transform-origin: top center;
  animation: arm-swing-left 0.8s ease-in-out infinite;
}

.hand.right {
  right: 0;
  transform-origin: top center;
  animation: arm-swing-right 0.8s ease-in-out infinite;
}

/* 睡觉状态下手 */
.papa-runner.sleeping .hand.left,
.papa-runner.sleeping .hand.right {
  animation: none;
  opacity: 0;
}

/* 腿 */
.leg {
  position: absolute;
  bottom: 0;
  width: 3px;
  height: 10px;
  background-color: #ffd166;
  border-radius: 2px;
  transition: all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
  z-index: 1;
}

.leg.left {
  left: 6px;
  transform-origin: bottom center;
  animation: leg-swing-left 0.8s ease-in-out infinite;
}

.leg.right {
  right: 6px;
  transform-origin: bottom center;
  animation: leg-swing-right 0.8s ease-in-out infinite;
}

/* 睡觉状态下腿 */
.papa-runner.sleeping .leg.left {
  animation: none;
  transform: rotate(120deg) translateY(-2px);
  height: 8px;
  left: 8px;
}

.papa-runner.sleeping .leg.right {
  animation: none;
  transform: rotate(60deg) translateY(-2px);
  height: 8px;
  right: 8px;
}

/* 反向跑步动画 */
.papa-runner.backward .hand.left {
  animation: arm-swing-right 0.8s ease-in-out infinite;
}

.papa-runner.backward .hand.right {
  animation: arm-swing-left 0.8s ease-in-out infinite;
}

.papa-runner.backward .leg.left {
  animation: leg-swing-right 0.8s ease-in-out infinite;
}

.papa-runner.backward .leg.right {
  animation: leg-swing-left 0.8s ease-in-out infinite;
}

/* 跑步动画 - 更简单的摆动 */
@keyframes arm-swing-left {
  0%, 100% {
    transform: rotate(-20deg);
  }
  50% {
    transform: rotate(20deg);
  }
}

@keyframes arm-swing-right {
  0%, 100% {
    transform: rotate(20deg);
  }
  50% {
    transform: rotate(-20deg);
  }
}

@keyframes leg-swing-left {
  0%, 100% {
    transform: rotate(20deg);
  }
  50% {
    transform: rotate(-20deg);
  }
}

@keyframes leg-swing-right {
  0%, 100% {
    transform: rotate(-20deg);
  }
  50% {
    transform: rotate(20deg);
  }
}

/* 呼吸泡泡容器 */
.bubble-container {
  position: absolute;
  bottom: 40px;
  left: 30px;
  z-index: 1;
}

/* 呼吸泡泡 */
.bubble {
  width: 8px;
  height: 8px;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  position: relative;
  animation: bubble-float 2s ease-in-out infinite;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.bubble::before {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 1.5px solid transparent;
  border-right: 1.5px solid transparent;
  border-top: 2px solid rgba(255, 255, 255, 0.8);
}

/* 呼吸动画 */
@keyframes breathe {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

/* 浮动动画 */
@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

/* 渐隐动画 */
@keyframes fade {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.9;
  }
}

/* 泡泡浮动动画 */
@keyframes bubble-float {
  0% {
    transform: translateY(0) scale(1);
    opacity: 0.5;
  }
  33% {
    transform: translateY(-5px) scale(1.2);
    opacity: 0.8;
  }
  66% {
    transform: translateY(-10px) scale(1.1);
    opacity: 0.6;
  }
  100% {
    transform: translateY(-15px) scale(0.9);
    opacity: 0;
  }
}


</style>