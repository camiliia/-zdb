<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="20" questionType="multiple" />
      
      
      <QuestionCheckbox
        ref="questionRef"
        :question="question"
        v-model="selectedAssociations"
        v-model:otherModelValue="otherAssociation"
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
  title: 'A3. 疗愈联想：当听到“疗愈”一词时，您最先联想到的是？【多选题，限选3项】',
  required: true,
  maxSelect: 3,
  hasOther: true,
  options: [
    { label: '专业的心理咨询', value: 'counseling' },
    { label: '按摩、SPA等身体放松', value: 'body_relax' },
    { label: '冥想、正念、呼吸练习', value: 'meditation' },
    { label: '艺术、音乐、书写等表达', value: 'art' },
    { label: '与朋友倾诉、参加支持小组', value: 'social_support' },
    { label: '走进大自然', value: 'nature' },
    { label: '消费体验（如声疗、芳疗）', value: 'consumerism' },
    { label: '玄学、神秘学', value: 'mysticism' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedAssociations = ref(store.state.part_a.a3_healing_associations || [])
const otherAssociation = ref(store.state.part_a.a3_association_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  store.commit('updatePartA', {
    a3_healing_associations: selectedAssociations.value,
    a3_association_other: otherAssociation.value
  })
  
  // 跳转到上一题
  router.push('/question/a2')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartA', {
    a3_healing_associations: selectedAssociations.value,
    a3_association_other: otherAssociation.value
  })
  
  // 跳转到下一题
  router.push('/question/a4')
}
</script>

<style scoped>
</style>
