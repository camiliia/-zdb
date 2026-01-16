<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="45" questionType="single" />
      
      
      <h3>B4. 体验评价：请根据最近一次体验评分（1为非常不满意，5为非常满意）。</h3>
      
      <div class="ratings-container">
        <!-- 环境的舒适与沉浸感 -->
        <QuestionRate
          ref="ratingsRefs.environment"
          :question="ratings.environment"
          v-model="ratingsValues.environment"
        />
        
        <!-- 疗愈师的专业度与引导能力 -->
        <QuestionRate
          ref="ratingsRefs.professionalism"
          :question="ratings.professionalism"
          v-model="ratingsValues.professionalism"
        />
        
        <!-- 流程设计的完整性与体验感 -->
        <QuestionRate
          ref="ratingsRefs.process"
          :question="ratings.process"
          v-model="ratingsValues.process"
        />
        
        <!-- 即时放松与情绪改善的效果 -->
        <QuestionRate
          ref="ratingsRefs.immediate_effect"
          :question="ratings.immediate_effect"
          v-model="ratingsValues.immediate_effect"
        />
        
        <!-- 长期对情绪/压力的改善效果 -->
        <QuestionRate
          ref="ratingsRefs.long_term_effect"
          :question="ratings.long_term_effect"
          v-model="ratingsValues.long_term_effect"
        />
        
        <!-- 整体性价比 -->
        <QuestionRate
          ref="ratingsRefs.cost_performance"
          :question="ratings.cost_performance"
          v-model="ratingsValues.cost_performance"
        />
      </div>
      
      <div v-if="error" class="error-text">{{ error }}</div>
      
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
import QuestionRate from '../../components/QuestionRate.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()

// 评分组件引用
const ratingsRefs = reactive({
  environment: ref(null),
  professionalism: ref(null),
  process: ref(null),
  immediate_effect: ref(null),
  long_term_effect: ref(null),
  cost_performance: ref(null)
})

// 评分问题配置
const ratings = reactive({
  environment: {
    title: '环境的舒适与沉浸感',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  professionalism: {
    title: '疗愈师的专业度与引导能力',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  process: {
    title: '流程设计的完整性与体验感',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  immediate_effect: {
    title: '即时放松与情绪改善的效果',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  long_term_effect: {
    title: '长期对情绪/压力的改善效果',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  cost_performance: {
    title: '整体性价比',
    required: true,
    labels: ['非常不满意', '非常满意']
  }
})

// 评分值
// 从Vuex中恢复之前保存的评分
const savedRatings = store.state.part_b?.b4_ratings || {}

const ratingsValues = reactive({
  environment: savedRatings.environment || null,
  professionalism: savedRatings.professionalism || null,
  process: savedRatings.process || null,
  immediate_effect: savedRatings.immediate_effect || null,
  long_term_effect: savedRatings.long_term_effect || null,
  cost_performance: savedRatings.cost_performance || null
})

// 错误信息
const error = ref('')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_b) {
    store.commit('initPartB')
  }
  
  store.commit('updatePartB', {
    b4_ratings: { ...ratingsValues }
  })
  
  // 跳转到上一题
  router.push('/question/b3')
}

// 下一题
const nextQuestion = () => {
  // 验证所有评分
  let isValid = true
  error.value = ''
  
  for (const key in ratingsRefs) {
    if (ratingsRefs[key] && !ratingsRefs[key].value.validate()) {
      isValid = false
      break
    }
  }
  
  // 检查是否有未评分的项
  for (const key in ratingsValues) {
    if (ratingsValues[key] === null) {
      isValid = false
      break
    }
  }
  
  if (!isValid) {
    error.value = '请完成所有评分'
    return
  }
  
  // 保存答案
  store.commit('updatePartB', {
    b4_ratings: { ...ratingsValues }
  })
  
  // 跳转到下一题
  router.push('/question/b5')
}
</script>

<style scoped>
.ratings-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.error-text {
  text-align: center;
  margin: 10px 0;
}
</style>
