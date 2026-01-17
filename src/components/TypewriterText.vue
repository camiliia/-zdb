<template>
  <div class="typewriter-container" :class="{ 'typewriter-rich': hasFormatter }">
    <div class="typewriter-text" v-html="displayedHtml"></div>
    <span class="cursor" v-if="typing">|</span>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'

// Props
const props = defineProps({
  text: {
    type: String,
    required: true
  },
  speed: {
    type: Number,
    default: 50 // 打字速度，单位ms/字符
  },
  final: {
    type: Boolean,
    default: false
  },
  formatter: {
    type: Function,
    default: null
  }
})

const emit = defineEmits(['done'])

// State
const displayedRaw = ref('')
const currentIndex = ref(0)
const typing = ref(false)
let animationFrameId = null
let lastTypeTime = 0
const hasEmittedDone = ref(false)

const hasFormatter = computed(() => typeof props.formatter === 'function')

const escapeHtml = (value) => {
  return (value ?? '')
    .toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const displayedHtml = computed(() => {
  if (!hasFormatter.value) return displayedRaw.value
  try {
    return props.formatter(displayedRaw.value)
  } catch (err) {
    return escapeHtml(displayedRaw.value)
  }
})

// 打字机效果
const typeText = (timestamp) => {
  // 如果已经显示了所有内容，停止
  if (currentIndex.value >= cleanedText.value.length) {
    typing.value = false
    animationFrameId = null
    if (props.final && !hasEmittedDone.value) {
      hasEmittedDone.value = true
      emit('done')
    }
    return
  }

  typing.value = true

  // 控制打字速度
  if (!timestamp || timestamp - lastTypeTime >= props.speed) {
    // 添加下一个字符
    displayedRaw.value += cleanedText.value.charAt(currentIndex.value)
    currentIndex.value++
    lastTypeTime = timestamp
  }

  // 继续
  animationFrameId = requestAnimationFrame(typeText)
}

// 清理文本
const cleanedText = ref('')

const cleanText = (text) => {
  const normalized = (text ?? '').toString().replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  if (hasFormatter.value) return normalized
  return escapeHtml(normalized)
}

// 监听文本变化
watch(() => [props.text, hasFormatter.value], ([newText]) => {
  const nextCleaned = cleanText(newText)

  if (nextCleaned.startsWith(cleanedText.value) && nextCleaned.length >= cleanedText.value.length) {
    cleanedText.value = nextCleaned
    if (!animationFrameId && currentIndex.value < cleanedText.value.length) {
      animationFrameId = requestAnimationFrame(typeText)
    }
    return
  }

  cleanedText.value = nextCleaned
  displayedRaw.value = ''
  currentIndex.value = 0
  hasEmittedDone.value = false
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  animationFrameId = requestAnimationFrame(typeText)
}, { immediate: true })

watch(() => props.final, (isFinal) => {
  if (!isFinal) hasEmittedDone.value = false
})

// 组件挂载时开始打字
onMounted(() => {
  if (!animationFrameId && currentIndex.value < cleanedText.value.length) {
    animationFrameId = requestAnimationFrame(typeText)
  }
})
</script>

<style scoped>
.typewriter-container {
  position: relative;
  font-size: 16px;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
  word-break: break-word;
}

.typewriter-container.typewriter-rich {
  white-space: normal;
}

.typewriter-text {
  font-family: 'Microsoft YaHei', sans-serif;
  display: inline;
}

.cursor {
  display: inline-block;
  color: #666;
  animation: blink 1s infinite;
  vertical-align: middle;
  margin-left: 2px;
  font-weight: bold;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
</style>
