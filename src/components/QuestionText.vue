<template>
  <div class="question-text">
    <div class="question-title">
      {{ question.title }}
      <span v-if="question.required" class="required">*</span>
    </div>
    
    <div v-if="question.hint" class="hint-text">{{ question.hint }}</div>
    
    <textarea
      v-if="question.type === 'textarea'"
      class="textarea"
      :placeholder="question.placeholder || '请输入您的回答'"
      v-model="inputValue"
      @input="updateValue"
      :disabled="disabled"
      :rows="question.rows || 5"
    ></textarea>
    
    <input
      v-else
      type="text"
      class="text-input"
      :placeholder="question.placeholder || '请输入您的回答'"
      v-model="inputValue"
      @input="updateValue"
      :disabled="disabled"
      :maxlength="question.maxlength"
    />
    
    <div v-if="question.maxlength" class="char-count">
      {{ inputValue.length }}/{{ question.maxlength }}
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
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const inputValue = ref(props.modelValue)
const error = ref('')

// 监听外部值变化
watch(
  () => props.modelValue,
  (newVal) => {
    inputValue.value = newVal
  }
)

// 更新值
const updateValue = () => {
  emit('update:modelValue', inputValue.value)
  emit('change', inputValue.value)
  error.value = ''
}

// 验证函数
defineExpose({
  validate: () => {
    if (props.question.required && !inputValue.value.trim()) {
      error.value = '请输入您的回答'
      return false
    }
    
    if (props.question.minlength && inputValue.value.length < props.question.minlength) {
      error.value = `回答不能少于${props.question.minlength}个字符`
      return false
    }
    
    if (props.question.maxlength && inputValue.value.length > props.question.maxlength) {
      error.value = `回答不能超过${props.question.maxlength}个字符`
      return false
    }
    
    error.value = ''
    return true
  }
})
</script>

<style scoped>
.question-text {
  width: 100%;
}

.char-count {
  font-size: 14px;
  color: var(--light-text);
  text-align: right;
  margin-top: 8px;
}

.error-text {
  color: var(--danger-color);
  font-size: 14px;
  margin-top: 8px;
}
</style>
