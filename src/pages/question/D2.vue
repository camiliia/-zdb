<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="97.5" questionType="single" />
      
      
      <h3>D2. 直接对比选择：如果同样支付100元，您更倾向于？【单选】</h3>
      
      <QuestionRadio
        ref="preferenceRef"
        :question="preferenceQuestion"
        v-model="preference"
      />
      
      <!-- 选择原因 -->
      <div v-if="preference" class="reasons-section">
        <h4>选择原因【可多选】：</h4>
        <QuestionCheckbox
          ref="reasonsRef"
          :question="reasonsQuestion"
          v-model="selectedReasons"
          v-model:otherModelValue="otherReason"
        />
      </div>
      
      <div class="button-group">
        <button class="button button-secondary" @click="prevQuestion">
          上一题
        </button>
        <button class="button button-primary" @click="nextQuestion">
          下一题
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import QuestionRadio from '../../components/QuestionRadio.vue'
import QuestionCheckbox from '../../components/QuestionCheckbox.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const preferenceRef = ref(null)
const reasonsRef = ref(null)

// 偏好问题配置
const preferenceQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: 'A. 参加一次一小时的专业颂钵音疗体验（环境私密，一对一引导）', value: 'A' },
    { label: 'B. 参加一次三小时的社群互助茶话会+自然徒步（以同伴交流为主）', value: 'B' }
  ]
})

// 原因问题配置
const reasonsQuestion = reactive({
  title: '',
  required: true,
  hasOther: true,
  options: [
    { label: '更追求专业深度/效果', value: 'professional_depth' },
    { label: '更看重交流时长与社交', value: 'communication' },
    { label: '社交需求强烈', value: 'social_needs' },
    { label: '认为性价比更高', value: 'cost_performance' },
    { label: '氛围更放松、无压力', value: 'relaxed' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const preference = ref(store.state.part_d?.d2_preference || null)
const selectedReasons = ref(store.state.part_d?.d2_reasons || [])
const otherReason = ref(store.state.part_d?.d2_reason_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_d) {
    store.commit('initPartD')
  }
  
  store.commit('updatePartD', {
    d2_preference: preference.value,
    d2_reasons: selectedReasons.value,
    d2_reason_other: otherReason.value
  })
  
  // 跳转到上一题
  router.push('/question/d1')
}

// 下一题
const nextQuestion = () => {
  // 验证偏好选择
  if (!preferenceRef.value.validate()) {
    return
  }
  
  // 验证原因选择
  if (selectedReasons.value.length > 0 && !reasonsRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartD', {
    d2_preference: preference.value,
    d2_reasons: selectedReasons.value,
    d2_reason_other: otherReason.value
  })
  
  // 跳转到下一题
  router.push('/question/d3')
}
</script>

<style scoped>
.reasons-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}

.reasons-section h4 {
  font-size: 16px;
  margin-bottom: 16px;
  color: var(--secondary-color);
}
</style>
