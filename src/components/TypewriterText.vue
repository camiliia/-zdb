<template>
  <div class="typewriter-container">
    <div class="typewriter-text" v-html="displayedText"></div>
    <span class="cursor" v-if="typing">|</span>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

// Props
const props = defineProps({
  text: {
    type: String,
    required: true
  },
  speed: {
    type: Number,
    default: 50 // 打字速度，单位ms/字符
  }
})

// State
const displayedText = ref('')
const currentIndex = ref(0)
const typing = ref(false)
let animationFrameId = null
let lastTypeTime = 0

// 打字机效果
const typeText = (timestamp) => {
  // 如果已经显示了所有内容，停止
  if (currentIndex.value >= cleanedText.value.length) {
    typing.value = false
    animationFrameId = null
    return
  }

  typing.value = true

  // 控制打字速度
  if (!timestamp || timestamp - lastTypeTime >= props.speed) {
    // 添加下一个字符
    displayedText.value += cleanedText.value.charAt(currentIndex.value)
    currentIndex.value++
    lastTypeTime = timestamp
  }

  // 继续
  animationFrameId = requestAnimationFrame(typeText)
}

// 清理文本（移除#号等）
const cleanedText = ref('')

const cleanText = (text) => {
  // 移除所有#号
  let cleaned = text.replace(/#/g, '')
  // 移除Markdown加粗格式，保留内容
  cleaned = cleaned.replace(/\*\*(.*?)\*\*/g, '$1')
  // 合并连续的空格为单个空格
  cleaned = cleaned.replace(/\s+/g, ' ')
  // 恢复段落分隔符（将段落之间的空格转换为换行）
  cleaned = cleaned.replace(/\s*？\s*/g, '？')
  cleaned = cleaned.replace(/\s*。\s*/g, '。\n')
  cleaned = cleaned.replace(/\s*，\s*/g, '，')
  cleaned = cleaned.replace(/\s*、\s*/g, '、')
  cleaned = cleaned.replace(/\s*：\s*/g, '：')
  cleaned = cleaned.replace(/\s*；\s*/g, '；')
  cleaned = cleaned.replace(/\s*！\s*/g, '！\n')
  cleaned = cleaned.replace(/\s*“\s*/g, '“')
  cleaned = cleaned.replace(/\s*”\s*/g, '”')
  cleaned = cleaned.replace(/\s*（\s*/g, '（')
  cleaned = cleaned.replace(/\s*）\s*/g, '）')
  cleaned = cleaned.replace(/\s*\-\s*/g, '\-')
  cleaned = cleaned.replace(/\s*\*\s*/g, '')
  cleaned = cleaned.replace(/\s*>\s*/g, '>')
  cleaned = cleaned.replace(/\s*·\s*/g, '·')
  cleaned = cleaned.replace(/\s*\.\s*/g, '\.')
  // 移除多余的空行
  cleaned = cleaned.replace(/\n\s*\n/g, '\n')
  // 确保标题后有换行
  cleaned = cleaned.replace(/(🌿|🌙|✨|💌|🧶)/g, '\n$1')
  return cleaned.trim()
}

// 监听文本变化
watch(() => props.text, (newText) => {
  // 清理文本
  cleanedText.value = cleanText(newText)
  // 重置状态
  displayedText.value = ''
  currentIndex.value = 0
  // 开始打字
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  animationFrameId = requestAnimationFrame(typeText)
}, { immediate: true })

// 组件挂载时开始打字
onMounted(() => {
  cleanedText.value = cleanText(props.text)
  animationFrameId = requestAnimationFrame(typeText)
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