<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="50" questionType="single" />
      
      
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
  title: 'B5. 参与形式：您通常以何种形式参与？',
  required: true,
  options: [
    { label: '几乎总是独自前往', value: 'alone' },
    { label: '经常与1-2位亲密朋友/伴侣一同', value: 'friend' },
    { label: '有时会参加多人拼团的工作坊', value: 'group' },
    { label: '视情况而定', value: 'varies' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const answer = ref(store.state.part_b?.b5_participation_form || null)

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_b) {
    store.commit('initPartB')
  }
  
  store.commit('updatePartB', {
    b5_participation_form: answer.value
  })
  
  // 跳转到上一题
  router.push('/question/b4')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartB', {
    b5_participation_form: answer.value
  })
  
  // 跳转到下一题
  router.push('/question/b6')
}
</script>

<style scoped>
</style>
