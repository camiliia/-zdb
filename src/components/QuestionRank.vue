<template>
  <div class="question-rank">
    <div class="question-title">
      {{ question.title }}
      <span v-if="question.required" class="required">*</span>
      <span class="hint-text">{{ question.hint || '请拖拽选项进行排序' }}</span>
    </div>
    
    <div class="rank-container" ref="rankContainer">
      <div
        v-for="(item, index) in sortedItems"
        :key="item.value"
        class="rank-item"
        :class="{ 'dragging': draggedItem === item.value }"
        draggable="true"
        @dragstart="handleDragStart(item.value)"
        @dragover.prevent
        @dragenter.prevent="handleDragEnter(item.value)"
        @dragend="handleDragEnd"
      >
        <div class="rank-number">{{ index + 1 }}</div>
        <span>{{ item.label }}</span>
      </div>
    </div>
    
    <div v-if="error" class="error-text">{{ error }}</div>
  </div>
</template>

<script setup>
import { ref, computed, watch, defineProps, defineEmits } from 'vue'

const props = defineProps({
  question: {
    type: Object,
    required: true
  },
  modelValue: {
    type: Array,
    default: () => []
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const rankContainer = ref(null)
const draggedItem = ref(null)
const dragOverItem = ref(null)
const error = ref('')

// 计算排序后的选项
const sortedItems = computed(() => {
  const sorted = [...props.question.options]
  
  if (props.modelValue.length > 0) {
    // 根据modelValue的顺序排序
    sorted.sort((a, b) => {
      const indexA = props.modelValue.indexOf(a.value)
      const indexB = props.modelValue.indexOf(b.value)
      
      if (indexA === -1) return 1
      if (indexB === -1) return -1
      
      return indexA - indexB
    })
  }
  
  return sorted
})

// 拖拽开始
const handleDragStart = (value) => {
  if (props.disabled) return
  draggedItem.value = value
}

// 拖拽进入
const handleDragEnter = (value) => {
  if (props.disabled || draggedItem.value === value) return
  dragOverItem.value = value
  
  // 重新排序
  const newOrder = [...props.modelValue]
  const draggedIndex = newOrder.indexOf(draggedItem.value)
  const targetIndex = newOrder.indexOf(value)
  
  if (draggedIndex !== -1 && targetIndex !== -1) {
    // 从原位置移除
    newOrder.splice(draggedIndex, 1)
    // 插入到新位置
    newOrder.splice(targetIndex, 0, draggedItem.value)
    
    emit('update:modelValue', newOrder)
    emit('change', newOrder)
  } else if (draggedIndex !== -1) {
    // 如果目标项不在排序中，添加到最后
    newOrder.splice(draggedIndex, 1)
    newOrder.push(draggedItem.value)
    
    emit('update:modelValue', newOrder)
    emit('change', newOrder)
  } else if (targetIndex !== -1) {
    // 如果拖拽项不在排序中，插入到目标位置
    newOrder.splice(targetIndex, 0, draggedItem.value)
    
    emit('update:modelValue', newOrder)
    emit('change', newOrder)
  } else {
    // 两者都不在排序中，添加到最后
    newOrder.push(draggedItem.value)
    
    emit('update:modelValue', newOrder)
    emit('change', newOrder)
  }
}

// 拖拽结束
const handleDragEnd = () => {
  draggedItem.value = null
  dragOverItem.value = null
}

// 初始化排序
watch(
  () => props.question.options,
  (newOptions) => {
    // 如果还没有排序，初始化排序
    if (props.modelValue.length === 0 && newOptions.length > 0) {
      const initialOrder = newOptions.map(option => option.value)
      emit('update:modelValue', initialOrder)
      emit('change', initialOrder)
    }
  },
  { immediate: true, deep: true }
)

// 验证函数
defineExpose({
  validate: () => {
    if (props.question.required && props.modelValue.length === 0) {
      error.value = '请完成排序'
      return false
    }
    
    error.value = ''
    return true
  }
})
</script>

<style scoped>
.question-rank {
  width: 100%;
}

.rank-container {
  margin: 20px 0;
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 12px;
  background-color: var(--light-bg);
  border: 2px solid var(--border-color);
  border-radius: 12px;
  cursor: move;
  transition: all 0.3s ease;
}

.rank-item:hover {
  border-color: var(--primary-color);
  background-color: rgba(0, 122, 255, 0.05);
}

.rank-item.dragging {
  opacity: 0.5;
  transform: scale(1.02);
}

.rank-number {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--primary-color);
  color: white;
  border-radius: 50%;
  margin-right: 16px;
  font-weight: 600;
}

.error-text {
  color: var(--danger-color);
  font-size: 14px;
  margin-top: 8px;
}
</style>
