<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="60" questionType="multiple" />
      
      
      <QuestionCheckbox
        ref="questionRef"
        :question="question"
        v-model="selectedActivities"
        v-model:otherModelValue="otherActivity"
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
  title: 'C0. 活动形式：您参与的互助社群主要活动形式有哪些？【可多选】',
  required: true,
  hasOther: true,
  options: [
    { label: '线下聚谈/分享会', value: 'offline_talk' },
    { label: '自然徒步/露营/城市漫步', value: 'hiking' },
    { label: '线上语音/文字交流', value: 'online_chat' },
    { label: '主题沙龙（情绪管理、读书等）', value: 'salon' },
    { label: '手工/艺术共创活动', value: 'art_creative' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedActivities = ref(store.state.part_c?.c0_activities || [])
const otherActivity = ref(store.state.part_c?.c0_activity_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_c) {
    store.commit('initPartC')
  }
  
  store.commit('updatePartC', {
    c0_activities: selectedActivities.value,
    c0_activity_other: otherActivity.value
  })
  
  // 根据A4题的答案决定上一题是哪里
  const a4Answer = store.state.part_a.a4_experience_type
  
  if (a4Answer === 'both') {
    // 如果两者都参加过，上一题是B7
    router.push('/question/b7')
  } else {
    // 否则上一题是A4
    router.push('/question/a4')
  }
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartC', {
    c0_activities: selectedActivities.value,
    c0_activity_other: otherActivity.value
  })
  
  // 跳转到下一题
  router.push('/question/c1')
}
</script>

<style scoped>
</style>
