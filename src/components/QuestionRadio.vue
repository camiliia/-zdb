<template>
  <div class="question-radio">
    <div class="question-title">
      {{ question.title }}
      <span v-if="question.required" class="required">*</span>
    </div>
    
    <div class="options-container">
      <div
        v-for="(option, index) in question.options"
        :key="index"
        class="option-item"
        :class="{ 'selected': selectedValue === option.value }"
        @click="selectOption(option.value)"
      >
        <div class="radio-button" :class="{ 'selected': selectedValue === option.value }"></div>
        <span>{{ option.label }}</span>
      </div>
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
    type: [String, Number, Boolean],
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

// 选择选项
const selectOption = (value) => {
  if (props.disabled) return
  
  selectedValue.value = value
  emit('update:modelValue', value)
  emit('change', value)
  error.value = ''
}

// 验证函数
defineExpose({
  validate: () => {
    if (props.question.required && selectedValue.value === null) {
      error.value = '请选择一个选项'
      return false
    }
    error.value = ''
    return true
  }
})
</script>

<style scoped>
.question-radio {
  width: 100%;
}

.error-text {
  color: var(--danger-color);
  font-size: 14px;
  margin-top: 8px;
}
</style>
