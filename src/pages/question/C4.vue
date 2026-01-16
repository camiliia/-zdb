<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="85" questionType="single" />
      
      
      <h3>C4. 优势与挑战：</h3>
      
      <!-- 最大优势 -->
      <div class="sub-question">
        <div class="question-title">最大优势：【单选】</div>
        <QuestionRadio
          ref="advantageRef"
          :question="advantageQuestion"
          v-model="advantage"
        />
        
        <!-- 其他优势输入框 -->
        <div v-if="advantage === 'other'" class="other-input">
          <input
            type="text"
            class="text-input"
            placeholder="请输入其他优势"
            v-model="advantageOther"
          />
        </div>
      </div>
      
      <!-- 最大挑战 -->
      <div class="sub-question">
        <div class="question-title">最大挑战：【单选】</div>
        <QuestionRadio
          ref="challengeRef"
          :question="challengeQuestion"
          v-model="challenge"
        />
        
        <!-- 其他挑战输入框 -->
        <div v-if="challenge === 'other'" class="other-input">
          <input
            type="text"
            class="text-input"
            placeholder="请输入其他挑战"
            v-model="challengeOther"
          />
        </div>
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
import QuestionRadio from '../../components/QuestionRadio.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const advantageRef = ref(null)
const challengeRef = ref(null)

// 最大优势问题配置
const advantageQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '情感真实', value: 'emotional_realness' },
    { label: '成本极低', value: 'low_cost' },
    { label: '持续陪伴', value: 'continuous_support' },
    { label: '信息互助', value: 'information_sharing' },
    { label: '其他', value: 'other' }
  ]
})

// 最大挑战问题配置
const challengeQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '活动难以持续', value: 'unsustainable' },
    { label: '人员流动大', value: 'high_turnover' },
    { label: '专业度有限', value: 'limited_professionalism' },
    { label: '隐私风险', value: 'privacy_risk' },
    { label: '活动形式单一', value: 'single_format' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const advantage = ref(store.state.part_c?.c4_advantage || null)
const advantageOther = ref(store.state.part_c?.c4_advantage_other || '')
const challenge = ref(store.state.part_c?.c4_challenge || null)
const challengeOther = ref(store.state.part_c?.c4_challenge_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_c) {
    store.commit('initPartC')
  }
  
  store.commit('updatePartC', {
    c4_advantage: advantage.value,
    c4_advantage_other: advantageOther.value,
    c4_challenge: challenge.value,
    c4_challenge_other: challengeOther.value
  })
  
  // 跳转到上一题
  router.push('/question/c3')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!advantageRef.value.validate() || !challengeRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartC', {
    c4_advantage: advantage.value,
    c4_advantage_other: advantageOther.value,
    c4_challenge: challenge.value,
    c4_challenge_other: challengeOther.value
  })
  
  // 跳转到下一题
  router.push('/question/c5')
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

.other-input {
  margin-top: 12px;
  padding-left: 20px;
}
</style>
