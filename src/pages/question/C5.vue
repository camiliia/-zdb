<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="90" questionType="single" />
      
      
      <h3>C5. 可持续性看法：</h3>
      
      <!-- 费用上限问题 -->
      <div class="sub-question">
        <div class="question-title">您能接受的、用于维持社群的每次活动人均费用上限约为？【单选】</div>
        <QuestionRadio
          ref="priceLimitRef"
          :question="priceLimitQuestion"
          v-model="priceLimit"
        />
      </div>
      
      <!-- 收费态度问题 -->
      <div class="sub-question">
        <div class="question-title">如果社群引入低偿收费，您的态度是？【单选】</div>
        <QuestionRadio
          ref="paymentAttitudeRef"
          :question="paymentAttitudeQuestion"
          v-model="paymentAttitude"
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
import QuestionRadio from '../../components/QuestionRadio.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const priceLimitRef = ref(null)
const paymentAttitudeRef = ref(null)

// 费用上限问题配置
const priceLimitQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '20元及以下', value: '0-20' },
    { label: '21-50元', value: '21-50' },
    { label: '51-100元', value: '51-100' },
    { label: '100元以上', value: '100+' }
  ]
})

// 收费态度问题配置
const paymentAttitudeQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '完全支持，愿意付费', value: 'support' },
    { label: '可以接受小幅收费', value: 'support_small_fee' },
    { label: '更希望保持纯粹的非营利性质', value: 'nonprofit' },
    { label: '收费就会考虑退出', value: 'quit' },
    { label: '无所谓', value: 'indifferent' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const priceLimit = ref(store.state.part_c?.c5_price_limit || null)
const paymentAttitude = ref(store.state.part_c?.c5_payment_attitude || null)

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_c) {
    store.commit('initPartC')
  }
  
  store.commit('updatePartC', {
    c5_price_limit: priceLimit.value,
    c5_payment_attitude: paymentAttitude.value
  })
  
  // 跳转到上一题
  router.push('/question/c4')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!priceLimitRef.value.validate() || !paymentAttitudeRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartC', {
    c5_price_limit: priceLimit.value,
    c5_payment_attitude: paymentAttitude.value
  })
  
  // C部分结束，跳转到D1
  router.push('/question/d1')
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
