<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="55" questionType="single" />
      
      
      <h3>B6. 消费心理：您对以下说法的同意程度是？（1为非常不同意，5为非常同意）</h3>
      
      <div class="ratings-container">
        <!-- 对自我健康的必要投资 -->
        <QuestionRate
          ref="ratingsRefs.investment"
          :question="ratings.investment"
          v-model="ratingsValues.investment"
        />
        
        <!-- 偶尔的奢侈享受或自我奖励 -->
        <QuestionRate
          ref="ratingsRefs.luxury"
          :question="ratings.luxury"
          v-model="ratingsValues.luxury"
        />
        
        <!-- 担心他人看法 -->
        <QuestionRate
          ref="ratingsRefs.stigma"
          :question="ratings.stigma"
          v-model="ratingsValues.stigma"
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
  investment: ref(null),
  luxury: ref(null),
  stigma: ref(null)
})

// 评分问题配置
const ratings = reactive({
  investment: {
    title: '我认为这是一种对自我健康的必要投资。',
    required: true,
    labels: ['非常不同意', '非常同意']
  },
  luxury: {
    title: '这对我来说更像是一种偶尔的奢侈享受或自我奖励。',
    required: true,
    labels: ['非常不同意', '非常同意']
  },
  stigma: {
    title: '我担心他人认为我进行此类消费是“矫情”或“交智商税”。',
    required: true,
    labels: ['非常不同意', '非常同意']
  }
})

// 评分值
// 从Vuex中恢复之前保存的评分
const savedPsychology = store.state.part_b?.b6_psychology || {}

const ratingsValues = reactive({
  investment: savedPsychology.investment || null,
  luxury: savedPsychology.luxury || null,
  stigma: savedPsychology.stigma || null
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
    b6_psychology: { ...ratingsValues }
  })
  
  // 跳转到上一题
  router.push('/question/b5')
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
    b6_psychology: { ...ratingsValues }
  })
  
  // 跳转到下一题
  router.push('/question/b7')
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
