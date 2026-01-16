<template>
  <div class="question-rate">
    <div class="question-title">
      {{ question.title }}
      <span v-if="question.required" class="required">*</span>
    </div>
    
    <div class="rate-container">
      <div
        v-for="star in 5"
        :key="star"
        class="star"
        :class="{ 'active': selectedValue >= star }"
        @click="selectRate(star)"
      >
        ★
      </div>
    </div>
    
    <div class="rate-labels" v-if="question.labels">
      <span class="rate-label">{{ question.labels[0] }}</span>
      <span class="rate-label">{{ question.labels[1] }}</span>
    </div>
    
    <div v-if="error" class="error-text">{{ error }}</div>
  </div>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits } from 'vue'

const props = defineProps({
  question: {
    type: Object,
    required: true
  },
  modelValue: {
    type: Number,
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const selectedValue = ref(props.modelValue)
const error = ref('')

// 监听外部值变化
watch(
  () => props.modelValue,
  (newVal) => {
    selectedValue.value = newVal
  }
)

// 选择评分
const selectRate = (star) => {
  if (props.disabled) return
  
  selectedValue.value = star
  emit('update:modelValue', star)
  emit('change', star)
  error.value = ''
}

// 验证函数
defineExpose({
  validate: () => {
    if (props.question.required && selectedValue.value === null) {
      error.value = '请选择评分'
      return false
    }
    
    error.value = ''
    return true
  }
})
</script>

<style scoped>
.question-rate {
  width: 100%;
}

.rate-container {
  justify-content: center;
}

.rate-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  font-size: 14px;
  color: var(--light-text);
}

.rate-label {
  font-size: 14px;
}

.error-text {
  color: var(--danger-color);
  font-size: 14px;
  margin-top: 8px;
  text-align: center;
}
</style>
