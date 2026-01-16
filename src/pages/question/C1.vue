<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="65" questionType="multiple" />
      
      
      <h3>C1. 参与动机与频率：</h3>
      
      <!-- 动机问题 -->
      <div class="sub-question">
        <div class="question-title">动机：【多选题】</div>
        <QuestionCheckbox
          ref="motivesRef"
          :question="motivesQuestion"
          v-model="selectedMotives"
        />
      </div>
      
      <!-- 频率问题 -->
      <div class="sub-question">
        <div class="question-title">频率：</div>
        <QuestionRadio
          ref="frequencyRef"
          :question="frequencyQuestion"
          v-model="frequency"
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
import QuestionCheckbox from '../../components/QuestionCheckbox.vue'
import QuestionRadio from '../../components/QuestionRadio.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const motivesRef = ref(null)
const frequencyRef = ref(null)

// 动机问题配置
const motivesQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '寻找共鸣与归属感', value: 'resonance' },
    { label: '低成本缓解压力', value: 'low_cost' },
    { label: '学习自我疗愈方法', value: 'learn' },
    { label: '拓展社交圈', value: 'social' },
    { label: '对组织者的信任', value: 'trust' },
    { label: '好奇与兴趣', value: 'curiosity' }
  ]
})

// 频率问题配置
const frequencyQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '每周一次或更多', value: 'weekly' },
    { label: '每2-4周一次', value: 'biweekly' },
    { label: '每月一次', value: 'monthly' },
    { label: '不定期参与', value: 'irregular' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedMotives = ref(store.state.part_c?.c1_motives || [])
const frequency = ref(store.state.part_c?.c1_frequency || null)

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_c) {
    store.commit('initPartC')
  }
  
  store.commit('updatePartC', {
    c1_motives: selectedMotives.value,
    c1_frequency: frequency.value
  })
  
  // 跳转到上一题
  router.push('/question/c0')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!motivesRef.value.validate() || !frequencyRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartC', {
    c1_motives: selectedMotives.value,
    c1_frequency: frequency.value
  })
  
  // 跳转到下一题
  router.push('/question/c2')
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
