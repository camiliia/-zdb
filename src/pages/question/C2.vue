<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="75" questionType="single" />
      
      
      <h3>C2. 社群体验评价：请对您参与的社群进行评分（1为非常不满意，5为非常满意）。</h3>
      
      <div class="ratings-container">
        <!-- 社群的开放性与包容度 -->
        <QuestionRate
          ref="ratingsRefs.openness"
          :question="ratings.openness"
          v-model="ratingsValues.openness"
        />
        
        <!-- 活动的组织质量与创意 -->
        <QuestionRate
          ref="ratingsRefs.quality"
          :question="ratings.quality"
          v-model="ratingsValues.quality"
        />
        
        <!-- 成员间的信任度与情感联结深度 -->
        <QuestionRate
          ref="ratingsRefs.trust"
          :question="ratings.trust"
          v-model="ratingsValues.trust"
        />
        
        <!-- 对个人情绪的实际支持效果 -->
        <QuestionRate
          ref="ratingsRefs.support"
          :question="ratings.support"
          v-model="ratingsValues.support"
        />
        
        <!-- 组织者/领导者的引导与专业度 -->
        <QuestionRate
          ref="ratingsRefs.leadership"
          :question="ratings.leadership"
          v-model="ratingsValues.leadership"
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
  openness: ref(null),
  quality: ref(null),
  trust: ref(null),
  support: ref(null),
  leadership: ref(null)
})

// 评分问题配置
const ratings = reactive({
  openness: {
    title: '社群的开放性与包容度',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  quality: {
    title: '活动的组织质量与创意',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  trust: {
    title: '成员间的信任度与情感联结深度',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  support: {
    title: '对个人情绪的实际支持效果',
    required: true,
    labels: ['非常不满意', '非常满意']
  },
  leadership: {
    title: '组织者/领导者的引导与专业度',
    required: true,
    labels: ['非常不满意', '非常满意']
  }
})

// 评分值
// 从Vuex中恢复之前保存的评分
const savedRatings = store.state.part_c?.c2_ratings || {}

const ratingsValues = reactive({
  openness: savedRatings.openness || null,
  quality: savedRatings.quality || null,
  trust: savedRatings.trust || null,
  support: savedRatings.support || null,
  leadership: savedRatings.leadership || null
})

// 错误信息
const error = ref('')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_c) {
    store.commit('initPartC')
  }
  
  store.commit('updatePartC', {
    c2_ratings: { ...ratingsValues }
  })
  
  // 跳转到上一题
  router.push('/question/c1')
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
  store.commit('updatePartC', {
    c2_ratings: { ...ratingsValues }
  })
  
  // 跳转到下一题
  router.push('/question/c3')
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
