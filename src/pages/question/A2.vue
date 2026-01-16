<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="15" questionType="multiple" />
      
      
      <QuestionCheckbox
        ref="questionRef"
        :question="question"
        v-model="selectedSources"
        v-model:otherModelValue="otherSource"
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
  title: 'A2. 压力来源：您的压力主要来自于哪些方面？【多选题，请选择1-3项】',
  required: true,
  maxSelect: 3,
  hasOther: true,
  options: [
    { label: '工作/学业负担', value: 'work' },
    { label: '经济状况与未来发展', value: 'money' },
    { label: '人际关系（家庭、朋友、伴侣）', value: 'relationship' },
    { label: '自我成长与价值实现', value: 'self_growth' },
    { label: '健康问题', value: 'health' },
    { label: '社交媒体/信息过载', value: 'social_media' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedSources = ref(store.state.part_a.a2_pressure_sources || [])
const otherSource = ref(store.state.part_a.a2_pressure_source_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  store.commit('updatePartA', {
    a2_pressure_sources: selectedSources.value,
    a2_pressure_source_other: otherSource.value
  })
  
  // 跳转到上一题
  router.push('/question/a1')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartA', {
    a2_pressure_sources: selectedSources.value,
    a2_pressure_source_other: otherSource.value
  })
  
  // 跳转到下一题
  router.push('/question/a3')
}
</script>

<style scoped>
</style>
