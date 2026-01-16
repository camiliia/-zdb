<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="25" questionType="single" />
      
      
      <QuestionRadio
        ref="questionRef"
        :question="question"
        v-model="answer"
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
import QuestionRadio from '../../components/QuestionRadio.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const questionRef = ref(null)

// 问题配置
const question = reactive({
  title: 'A4. 体验类型：您近一年内是否有过以下为了缓解压力、调节情绪而进行的专门活动？【单选题】',
  required: true,
  options: [
    { label: '是，我付费参加过商业场所的沉浸式疗愈体验（如：声音疗愈/颂钵、芳香疗法等）', value: 'commercial_only' },
    { label: '是，我参与过非营利的、同伴互助性质的疗愈社群或小组活动（如：定期聚会、分享会等）', value: 'community_only' },
    { label: '是，两者都参加过', value: 'both' },
    { label: '否，两者都未曾参加过', value: 'none' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const answer = ref(store.state.part_a.a4_experience_type || null)

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  store.commit('updatePartA', {
    a4_experience_type: answer.value
  })
  
  // 跳转到上一题
  router.push('/question/a3')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartA', {
    a4_experience_type: answer.value
  })
  
  // 根据答案跳转
  switch (answer.value) {
    case 'commercial_only':
      // 跳转到B0
      router.push('/question/b0')
      break
    case 'community_only':
      // 跳转到C0
      router.push('/question/c0')
      break
    case 'both':
      // 跳转到B0
      router.push('/question/b0')
      break
    case 'none':
      // 跳转到D1
      router.push('/question/d1')
      break
    default:
      router.push('/question/d1')
  }
}
</script>

<style scoped>
</style>
