<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="20" questionType="multiple" />
      
      
      <QuestionCheckbox
        ref="questionRef"
        :question="question"
        v-model="selectedTypes"
        v-model:otherModelValue="otherType"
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
  title: 'B0. 体验类型：您体验过的商业疗愈具体类型有哪些？【可多选】',
  required: true,
  hasOther: true,
  options: [
    { label: '颂钵 / 音叉等声音疗愈', value: 'singing_bowl' },
    { label: '精油芳疗（按摩/香薰）', value: 'aromatherapy' },
    { label: '专业冥想/正念引导课程', value: 'meditation_course' },
    { label: '艺术疗愈（绘画/书写等）', value: 'art_therapy' },
    { label: '温泉/SPA/水疗', value: 'spa' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedTypes = ref(store.state.part_b?.b0_types || [])
const otherType = ref(store.state.part_b?.b0_type_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (selectedTypes.value.length > 0 || otherType.value) {
    // 确保part_b已初始化
    if (!store.state.part_b) {
      store.commit('initPartB')
    }
    
    // 保存当前答案
    store.commit('updatePartB', {
      b0_types: selectedTypes.value,
      b0_type_other: otherType.value
    })
  }
  
  // 跳转到上一题
  router.push('/question/a4')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartB', {
    b0_types: selectedTypes.value,
    b0_type_other: otherType.value
  })
  
  // 跳转到下一题
  router.push('/question/b1')
}
</script>

<style scoped>
</style>
