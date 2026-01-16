<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="100" questionType="single" />
      
      
      <QuestionText
        ref="questionRef"
        :question="question"
        v-model="emotionText"
      />
      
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
import QuestionText from '../../components/QuestionText.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const questionRef = ref(null)

// 问题配置
const question = reactive({
  title: 'E1. 【开放式文本题】 请用几句话描述您最近最想疏解的一种情绪或心理状态。',
  required: true,
  type: 'textarea',
  hint: '示例：最近工作压力大，总觉得力不从心，想找个方式放松但不知道选什么；社交后总感到疲惫，想独处又怕孤独。描述越具体，AI给出的建议越精准哦～',
  placeholder: '请详细描述您的情绪或心理状态...',
  rows: 6
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const emotionText = ref(store.state.part_e?.e1_emotion_text || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_e) {
    store.commit('initPartE')
  }
  
  store.commit('updatePartE', {
    e1_emotion_text: emotionText.value
  })
  
  // 跳转到上一题
  router.push('/question/d3')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartE', {
    e1_emotion_text: emotionText.value
  })
  
  // 跳转到F部分
  router.push('/question/f1')
}
</script>

<style scoped>
</style>
