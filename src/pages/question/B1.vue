<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="30" questionType="single" />
      
      
      <h3>B1. 消费行为：您平均多久进行一次商业疗愈消费？单次可接受的支出范围是？</h3>
      
      <!-- 频率问题 -->
      <div class="sub-question">
        <div class="question-title">频率：</div>
        <QuestionRadio
          ref="frequencyRef"
          :question="frequencyQuestion"
          v-model="frequency"
        />
      </div>
      
      <!-- 预算问题 -->
      <div class="sub-question">
        <div class="question-title">支出：</div>
        <QuestionRadio
          ref="budgetRef"
          :question="budgetQuestion"
          v-model="budget"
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
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const frequencyRef = ref(null)
const budgetRef = ref(null)

// 频率问题配置
const frequencyQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '每周一次或更多', value: 'weekly' },
    { label: '每2-4周一次', value: 'biweekly' },
    { label: '每季度一次', value: 'monthly' },
    { label: '半年一次', value: 'half_year' },
    { label: '仅体验过1-2次', value: 'rare' }
  ]
})

// 预算问题配置
const budgetQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '50元以下', value: '0-50' },
    { label: '51-300元', value: '51-300' },
    { label: '301-500元', value: '301-500' },
    { label: '501-800元', value: '501-800' },
    { label: '800元以上', value: '800+' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const frequency = ref(store.state.part_b?.b1_frequency || null)
const budget = ref(store.state.part_b?.b1_budget || null)

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_b) {
    store.commit('initPartB')
  }
  
  store.commit('updatePartB', {
    b1_frequency: frequency.value,
    b1_budget: budget.value
  })
  
  // 跳转到上一题
  router.push('/question/b0')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!frequencyRef.value.validate() || !budgetRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartB', {
    b1_frequency: frequency.value,
    b1_budget: budget.value
  })
  
  // 跳转到下一题
  router.push('/question/b2')
}
</script>

<style scoped>
.sub-question {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 12px;
}

.sub-question .question-title {
  font-size: 16px;
  margin-bottom: 12px;
  color: var(--secondary-color);
}
</style>
