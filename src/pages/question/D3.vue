<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="100" questionType="single" />
      
      
      <h3>D3. 融合方案兴趣：如果出现以下新模式，您的尝试意愿如何？（1为完全不愿尝试，5为非常愿意尝试）</h3>
      
      <div class="ratings-container">
        <!-- 专业工作坊+后续社群 -->
        <QuestionRate
          ref="ratingsRefs.workshop_plus_group"
          :question="ratings.workshop_plus_group"
          v-model="ratingsValues.workshop_plus_group"
        />
        
        <!-- 社群孵化商业项目 -->
        <QuestionRate
          ref="ratingsRefs.group_incubate_product"
          :question="ratings.group_incubate_product"
          v-model="ratingsValues.group_incubate_product"
        />
        
        <!-- 绵阳本地会员制疗愈空间 -->
        <QuestionRate
          ref="ratingsRefs.membership_space"
          :question="ratings.membership_space"
          v-model="ratingsValues.membership_space"
        />
      </div>
      
      <div v-if="error" class="error-text">{{ error }}</div>
      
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
import QuestionRate from '../../components/QuestionRate.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()

// 评分组件引用
const ratingsRefs = reactive({
  workshop_plus_group: ref(null),
  group_incubate_product: ref(null),
  membership_space: ref(null)
})

// 评分问题配置
const ratings = reactive({
  workshop_plus_group: {
    title: '专业工作坊+后续社群（付费工作坊后加入长期交流群）',
    required: true,
    labels: ['完全不愿尝试', '非常愿意尝试']
  },
  group_incubate_product: {
    title: '社群孵化商业项目（由社群发起，共创高性价比产品）',
    required: true,
    labels: ['完全不愿尝试', '非常愿意尝试']
  },
  membership_space: {
    title: '绵阳本地会员制疗愈空间（含线下活动+线上社群+合作门店折扣）',
    required: true,
    labels: ['完全不愿尝试', '非常愿意尝试']
  }
})

// 评分值
// 从Vuex中恢复之前保存的评分
const savedD3 = store.state.part_d.d3_interests || {}

const ratingsValues = reactive({
  workshop_plus_group: savedD3.workshop_plus_group || null,
  group_incubate_product: savedD3.group_incubate_product || null,
  membership_space: savedD3.membership_space || null
})

// 错误信息
const error = ref('')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  store.commit('updateD3Interests', ratingsValues)
  
  // 跳转到上一题
  router.push('/question/d2')
}

// 下一题
const nextQuestion = () => {
  // 验证所有评分
  let isValid = true
  error.value = ''
  
  for (const key in ratingsRefs) {
    if (ratingsRefs[key] && !ratingsRefs[key].value.validate()) {
      isValid = false
      break
    }
  }
  
  // 检查是否有未评分的项
  for (const key in ratingsValues) {
    if (ratingsValues[key] === null) {
      isValid = false
      break
    }
  }
  
  if (!isValid) {
    error.value = '请完成所有评分'
    return
  }
  
  // 保存答案
  store.commit('updateD3Interests', ratingsValues)
  
  // 跳转到E部分
  router.push('/question/e1')
}
</script>

<style scoped>
.ratings-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.error-text {
  text-align: center;
  margin: 10px 0;
}
</style>
