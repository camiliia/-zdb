<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="95" questionType="single" />
      
      
      <h3>D1. 模式认知：您对以下说法的同意程度是？（1为非常不同意，5为非常同意）</h3>
      
      <div class="ratings-container">
        <!-- 商业疗愈更能提供专业、深度的即时放松体验 -->
        <QuestionRate
          ref="ratingsRefs.commercial_relax"
          :question="ratings.commercial_relax"
          v-model="ratingsValues.commercial_relax"
        />
        
        <!-- 社群疗愈更能提供长期的情感支持与归属感 -->
        <QuestionRate
          ref="ratingsRefs.community_support"
          :question="ratings.community_support"
          v-model="ratingsValues.community_support"
        />
        
        <!-- 理想中的疗愈是专业引导和同伴支持的结合 -->
        <QuestionRate
          ref="ratingsRefs.combination_ideal"
          :question="ratings.combination_ideal"
          v-model="ratingsValues.combination_ideal"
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
  commercial_relax: ref(null),
  community_support: ref(null),
  combination_ideal: ref(null)
})

// 评分问题配置
const ratings = reactive({
  commercial_relax: {
    title: '商业疗愈更能提供专业、深度的即时放松体验。',
    required: true,
    labels: ['非常不同意', '非常同意']
  },
  community_support: {
    title: '社群疗愈更能提供长期的情感支持与归属感。',
    required: true,
    labels: ['非常不同意', '非常同意']
  },
  combination_ideal: {
    title: '我理想中的疗愈是“专业引导”和“同伴支持”的结合。',
    required: true,
    labels: ['非常不同意', '非常同意']
  }
})

// 评分值
// 从Vuex中恢复之前保存的评分
const savedD1 = store.state.part_d.d1_cognition || {}

const ratingsValues = reactive({
  commercial_relax: savedD1.commercial_relax || null,
  community_support: savedD1.community_support || null,
  combination_ideal: savedD1.combination_ideal || null
})

// 错误信息
const error = ref('')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  store.commit('updateD1Cognition', ratingsValues)
  
  // 根据A4题的答案决定上一题是哪里
  const a4Answer = store.state.part_a.a4_experience_type
  const hasB = store.state.part_b !== null
  const hasC = store.state.part_c !== null
  
  if (hasC) {
    // 如果有C部分，上一题是C5
    router.push('/question/c5')
  } else if (hasB) {
    // 如果只有B部分，上一题是B7
    router.push('/question/b7')
  } else {
    // 都没有，上一题是A4
    router.push('/question/a4')
  }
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
  store.commit('updateD1Cognition', ratingsValues)
  
  // 跳转到下一题
  router.push('/question/d2')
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
