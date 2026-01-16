<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="5" questionType="single" />
      
      
      <QuestionRadio
        ref="questionRef"
        :question="question"
        v-model="answer"
      />
      
      <div class="button-group">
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
  title: 'A1. 压力感知：过去一个月，您在日常生活中的整体压力感如何？',
  required: true,
  options: [
    { label: '非常大，难以承受', value: 5 },
    { label: '比较大，时常感到焦虑', value: 4 },
    { label: '一般，偶尔有压力', value: 3 },
    { label: '比较小，大部分时间轻松', value: 2 },
    { label: '几乎没有压力', value: 1 }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const answer = ref(store.state.part_a.a1_pressure_level || null)

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartA', {
    a1_pressure_level: answer.value
  })
  
  // 跳转到下一题
  router.push('/question/a2')
}
</script>

<style scoped>
.button-group {
  justify-content: flex-end;
}
</style>
