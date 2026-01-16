<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="40" questionType="single" />
      
      
      <QuestionRank
        ref="questionRef"
        :question="question"
        v-model="rankedFactors"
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
import QuestionRank from '../../components/QuestionRank.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const questionRef = ref(null)

// 问题配置
const question = reactive({
  title: 'B3. 决策关键：选择时，您最看重的三个因素是什么？【请排序】',
  required: true,
  hint: '请拖拽选项进行排序，第一名为您最看重的因素',
  options: [
    { label: '环境氛围与私密性', value: 'environment' },
    { label: '疗愈师的专业资质与口碑', value: 'professionalism' },
    { label: '项目内容的科学性与创新性', value: 'scientific' },
    { label: '价格与性价比', value: 'price' },
    { label: '地理位置与交通便利性', value: 'location' },
    { label: '用户评价与社交媒体热度', value: 'popularity' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案，否则初始化为所有选项的顺序
const initialFactors = store.state.part_b?.b3_decision_factors || question.options.map(option => option.value)
const rankedFactors = ref(initialFactors)

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_b) {
    store.commit('initPartB')
  }
  
  // 只取前三个因素
  const topThree = rankedFactors.value.slice(0, 3)
  
  store.commit('updatePartB', {
    b3_decision_factors: topThree
  })
  
  // 跳转到上一题
  router.push('/question/b2')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 只取前三个因素
  const topThree = rankedFactors.value.slice(0, 3)
  
  // 保存答案
  store.commit('updatePartB', {
    b3_decision_factors: topThree
  })
  
  // 跳转到下一题
  router.push('/question/b4')
}
</script>

<style scoped>
</style>
