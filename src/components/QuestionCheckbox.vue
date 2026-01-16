<template>
  <div class="question-checkbox">
    <div class="question-title">
      {{ question.title }}
      <span v-if="question.required" class="required">*</span>
      <span v-if="question.maxSelect" class="hint-text">（最多可选{{ question.maxSelect }}项）</span>
    </div>
    
    <div class="options-container">
      <div
        v-for="(option, index) in question.options"
        :key="index"
        class="option-item checkbox"
        :class="{ 'selected': selectedValues.includes(option.value), 'disabled': isOptionDisabled(option.value) }"
        @click="toggleOption(option.value)"
      >
        <div class="checkbox-button" :class="{ 'selected': selectedValues.includes(option.value) }"></div>
        <span>{{ option.label }}</span>
      </div>
    </div>
    
    <!-- 其他选项输入框 -->
    <div v-if="question.hasOther && selectedValues.includes('other')" class="other-input">
      <input
        type="text"
        class="text-input"
        placeholder="请输入其他选项"
        v-model="otherValue"
        @input="updateOtherValue"
      />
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
    type: Array,
    default: () => []
  },
  otherModelValue: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'update:otherModelValue', 'change'])

const selectedValues = ref([...props.modelValue])
const otherValue = ref(props.otherModelValue)
const error = ref('')

// 监听外部值变化
watch(
  () => props.modelValue,
  (newVal) => {
    selectedValues.value = [...newVal]
  },
  { deep: true }
)

watch(
  () => props.otherModelValue,
  (newVal) => {
    otherValue.value = newVal
  }
)

// 检查选项是否可点击
const isOptionDisabled = (value) => {
  if (props.disabled) return true
  if (!props.question.maxSelect) return false
  
  // 如果已经达到最大选择数，且当前选项未被选中，则禁用
  return selectedValues.value.length >= props.question.maxSelect && !selectedValues.value.includes(value)
}

// 切换选项
const toggleOption = (value) => {
  if (props.disabled || isOptionDisabled(value)) return
  
  const index = selectedValues.value.indexOf(value)
  if (index > -1) {
    // 取消选择
    selectedValues.value.splice(index, 1)
  } else {
    // 添加选择
    selectedValues.value.push(value)
  }
  
  emit('update:modelValue', [...selectedValues.value])
  emit('change', [...selectedValues.value], otherValue.value)
  error.value = ''
}

// 更新其他选项值
const updateOtherValue = () => {
  emit('update:otherModelValue', otherValue.value)
  emit('change', [...selectedValues.value], otherValue.value)
}

// 验证函数
defineExpose({
  validate: () => {
    if (props.question.required && selectedValues.value.length === 0) {
      error.value = '请至少选择一个选项'
      return false
    }
    
    if (props.question.maxSelect && selectedValues.value.length > props.question.maxSelect) {
      error.value = `最多只能选择${props.question.maxSelect}项`
      return false
    }
    
    if (props.question.hasOther && selectedValues.value.includes('other') && !otherValue.value.trim()) {
      error.value = '请输入其他选项内容'
      return false
    }
    
    error.value = ''
    return true
  }
})
</script>

<style scoped>
.question-checkbox {
  width: 100%;
}

.error-text {
  color: var(--danger-color);
  font-size: 14px;
  margin-top: 8px;
}
</style>
