<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="55" questionType="multiple" />
      
      
      <QuestionCheckbox
        ref="questionRef"
        :question="question"
        v-model="selectedPainPoints"
        v-model:otherModelValue="otherPainPoint"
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
import QuestionCheckbox from '../../components/QuestionCheckbox.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const questionRef = ref(null)

// 问题配置
const question = reactive({
  title: 'B7. 痛点与不足：您认为当前商业疗愈存在哪些不足？【可多选】',
  required: true,
  hasOther: true,
  options: [
    { label: '价格过高，复购率低', value: 'price_high' },
    { label: '效果宣传夸大，实际感受不明显', value: 'exaggerated' },
    { label: '效果持续性差，难以长期缓解压力', value: 'short_term' },
    { label: '服务同质化，缺乏特色', value: 'homogeneity' },
    { label: '疗愈师水平参差不齐', value: 'uneven' },
    { label: '预约不便或时间不灵活', value: 'inconvenient' },
    { label: '缺乏后续的跟进或社群支持', value: 'no_followup' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedPainPoints = ref(store.state.part_b?.b7_pain_points || [])
const otherPainPoint = ref(store.state.part_b?.b7_pain_point_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_b) {
    store.commit('initPartB')
  }
  
  store.commit('updatePartB', {
    b7_pain_points: selectedPainPoints.value,
    b7_pain_point_other: otherPainPoint.value
  })
  
  // 跳转到上一题
  router.push('/question/b6')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartB', {
    b7_pain_points: selectedPainPoints.value,
    b7_pain_point_other: otherPainPoint.value
  })
  
  // 获取A4题的答案，决定跳转方向
  const a4Answer = store.state.part_a.a4_experience_type
  
  if (a4Answer === 'both') {
    // 如果两者都参加过，跳转到C部分
    router.push('/question/c0')
  } else {
    // 否则跳转到D部分
    router.push('/question/d1')
  }
}
</script>

<style scoped>
</style>
