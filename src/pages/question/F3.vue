<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="100" questionType="single" />
      
      
      <h3>F3. 价值观倾向：您对以下说法的同意程度是？（1为非常不同意，5为非常同意）</h3>
      
      <div class="ratings-container">
        <!-- 乐于尝试新的生活方式和消费体验 -->
        <QuestionRate
          ref="ratingsRefs.try_new"
          :question="ratings.try_new"
          v-model="ratingsValues.try_new"
        />
        
        <!-- 消费时非常注重性价比 -->
        <QuestionRate
          ref="ratingsRefs.price_sensitive"
          :question="ratings.price_sensitive"
          v-model="ratingsValues.price_sensitive"
        />
        
        <!-- 心理健康和身体健康同样重要 -->
        <QuestionRate
          ref="ratingsRefs.health_priority"
          :question="ratings.health_priority"
          v-model="ratingsValues.health_priority"
        />
      </div>
      
      <div v-if="error" class="error-text">{{ error }}</div>
      
      <div class="button-group">
        <button class="button button-secondary" @click="prevQuestion">
          上一题
        </button>
        <button class="button button-primary" @click="nextQuestion">
          生成建议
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
import { setSurveyCompleted } from '../../utils/cookie'
import { resetAuthKey } from '../../utils/api'

const router = useRouter()
const store = useStore()

// 评分组件引用
const ratingsRefs = reactive({
  try_new: ref(null),
  price_sensitive: ref(null),
  health_priority: ref(null)
})

// 评分问题配置
const ratings = reactive({
  try_new: {
    title: '我乐于尝试新的生活方式和消费体验。',
    required: true,
    labels: ['非常不同意', '非常同意']
  },
  price_sensitive: {
    title: '我在消费时非常注重性价比。',
    required: true,
    labels: ['非常不同意', '非常同意']
  },
  health_priority: {
    title: '我认为心理健康和身体健康同样重要。',
    required: true,
    labels: ['非常不同意', '非常同意']
  }
})

// 评分值
// 从Vuex中恢复之前保存的评分
const savedF3 = store.state.part_f.f3_values || {}

const ratingsValues = reactive({
  try_new: savedF3.try_new || null,
  price_sensitive: savedF3.price_sensitive || null,
  health_priority: savedF3.health_priority || null
})

// 错误信息
const error = ref('')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  store.commit('updateF3Values', ratingsValues)
  
  // 跳转到上一题
  router.push('/question/f2')
}

// 提交问卷
const nextQuestion = async () => {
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
  store.commit('updateF3Values', ratingsValues)
  
  // 设置结束时间到Vuex
  store.commit('updateSurveyMeta', {
    end_time: new Date().toISOString()
  })
  
  // 设置Cookie标记用户已完成问卷
  setSurveyCompleted()

  resetAuthKey()
  
  // 直接跳转到AI建议页面
  router.push('/recommendation')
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
