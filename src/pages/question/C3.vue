<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="75" questionType="multiple" />
      
      
      <QuestionCheckbox
        ref="questionRef"
        :question="question"
        v-model="selectedRoles"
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
  title: 'C3. 参与深度：除了参与活动，您是否在社群中承担过以下角色？【多选题】',
  required: true,
  options: [
    { label: '活动发起者或主题提议者', value: 'initiator' },
    { label: '活动协助者（如场地布置、签到）', value: 'assistant' },
    { label: '积极的倾听者与反馈提供者', value: 'listener' },
    { label: '纯粹的参与者，不承担组织工作', value: 'participant' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedRoles = ref(store.state.part_c?.c3_roles || [])

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_c) {
    store.commit('initPartC')
  }
  
  store.commit('updatePartC', {
    c3_roles: selectedRoles.value
  })
  
  // 跳转到上一题
  router.push('/question/c2')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartC', {
    c3_roles: selectedRoles.value
  })
  
  // 跳转到下一题
  router.push('/question/c4')
}
</script>

<style scoped>
</style>
