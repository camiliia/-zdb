<template>
  <div class="container">
    <div class="card">
      <h1>问卷提交</h1>
      <div class="subtitle">请确认您的回答，点击提交按钮完成调查</div>
      
      <!-- 提交进度 -->
      <div class="progress-container">
        <div class="progress-bar" style="width: 100%"></div>
      </div>
      
      <!-- 问卷摘要 -->
      <div class="survey-summary">
        <h3>问卷摘要</h3>
        
        <!-- A部分摘要 -->
        <div class="section-summary">
          <h4>A部分：基础认知</h4>
          <p><strong>压力感知：</strong>{{ getPressureLevelText() }}</p>
          <p><strong>压力来源：</strong>{{ getArrayText(part_a.a2_pressure_sources) }}</p>
        </div>
        
        <!-- B部分摘要（如果有） -->
        <div v-if="part_b" class="section-summary">
          <h4>B部分：商业疗愈</h4>
          <p><strong>体验类型：</strong>{{ getArrayText(part_b.b0_types) }}</p>
          <p><strong>消费频率：</strong>{{ getFrequencyText(part_b.b1_frequency) }}</p>
        </div>
        
        <!-- C部分摘要（如果有） -->
        <div v-if="part_c" class="section-summary">
          <h4>C部分：社群疗愈</h4>
          <p><strong>活动形式：</strong>{{ getArrayText(part_c.c0_activities) }}</p>
          <p><strong>参与频率：</strong>{{ getFrequencyText(part_c.c1_frequency) }}</p>
        </div>
        
        <!-- D部分摘要 -->
        <div class="section-summary">
          <h4>D部分：模式对比</h4>
          <p><strong>直接对比选择：</strong>{{ getPreferenceText(part_d.d2_preference) }}</p>
        </div>
        
        <!-- E部分摘要 -->
        <div class="section-summary">
          <h4>E部分：心理状态</h4>
          <p><strong>情绪描述：</strong>{{ part_e.e1_emotion_text.substring(0, 100) }}{{ part_e.e1_emotion_text.length > 100 ? '...' : '' }}</p>
        </div>
        
        <!-- F部分摘要 -->
        <div class="section-summary">
          <h4>F部分：背景信息</h4>
          <p><strong>年龄：</strong>{{ getAgeText(part_f.f1_age) }}</p>
          <p><strong>性别：</strong>{{ getGenderText(part_f.f1_gender) }}</p>
          <p><strong>月收入：</strong>{{ getIncomeText(part_f.f2_income) }}</p>
        </div>
      </div>
      
      <!-- 提交按钮 -->
      <div class="button-group">
        <button class="button button-secondary" @click="prevQuestion">
          上一题
        </button>
        <button 
          class="button button-primary" 
          :disabled="submitting"
          @click="submitSurveyLocal"
        >
          {{ submitting ? '提交中...' : '提交问卷' }}
        </button>
        <!-- 测试路由的链接 -->
        <a href="/recommendation" class="button button-primary">直接访问建议页面</a>
      </div>
      
      <!-- 提交加载状态 -->
      <div v-if="submitting" class="submitting-container">
        <BrewingTeaLoader />
        <div class="submitting-text">正在提交问卷，请稍候...</div>
      </div>
      
      <!-- 提交结果 -->
      <div v-else-if="submitSuccess" class="success-message">
        <div class="success-icon">✓</div>
        <h3>提交成功！</h3>
        <div class="result-content">
          {{ resultMessage }}
        </div>
        <div class="button-group">
          <button class="button button-primary" @click="goToComplete">
            完成
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { submitSurvey as apiSubmitSurvey } from '../utils/api'
import BrewingTeaLoader from '../components/BrewingTeaLoader.vue'

const router = useRouter()
const store = useStore()
const submitting = ref(false)
const submitSuccess = ref(false)
const resultMessage = ref('')

// 获取问卷数据
const surveyData = computed(() => store.getters.getFullSurveyData)

// 各部分数据
const part_a = computed(() => surveyData.value.part_a)
const part_b = computed(() => surveyData.value.part_b)
const part_c = computed(() => surveyData.value.part_c)
const part_d = computed(() => surveyData.value.part_d)
const part_e = computed(() => surveyData.value.part_e)
const part_f = computed(() => surveyData.value.part_f)

// 格式化显示文本
const getPressureLevelText = () => {
  const level = part_a.value.a1_pressure_level
  const texts = ['几乎没有压力', '比较小，大部分时间轻松', '一般，偶尔有压力', '比较大，时常感到焦虑', '非常大，难以承受']
  return texts[level - 1] || level
}

const getArrayText = (array) => {
  if (!array || array.length === 0) return '无'
  return array.join('、')
}

const getFrequencyText = (frequency) => {
  const texts = {
    'less_than_once': '每月少于1次',
    '1-2_times': '每月1-2次',
    '3-5_times': '每月3-5次',
    'more_than_5_times': '每月5次以上'
  }
  return texts[frequency] || frequency
}

const getPreferenceText = (preference) => {
  const texts = {
    'commercial_better': '商业疗愈更好',
    'community_better': '社群疗愈更好',
    'both_good': '两者各有优势',
    'not_sure': '不确定'
  }
  return texts[preference] || preference
}

const getAgeText = (age) => {
  const texts = {
    '18-22': '18-22岁',
    '23-26': '23-26岁',
    '27-30': '27-30岁',
    '31-35': '31-35岁',
    '36-40': '36-40岁',
    'above_40': '40岁以上'
  }
  return texts[age] || age
}

const getGenderText = (gender) => {
  const texts = {
    'male': '男',
    'female': '女',
    'other': '其他'
  }
  return texts[gender] || gender
}

const getIncomeText = (income) => {
  const texts = {
    'less_3k': '3000元以下',
    '3k-5k': '3000-5000元',
    '5k-8k': '5000-8000元',
    '8k-15k': '8000-15000元',
    '15k-25k': '15000-25000元',
    'above_25k': '25000元以上'
  }
  return texts[income] || income
}

// 上一题
const prevQuestion = () => {
  // 根据当前进度决定上一题
  if (part_f.value) {
    router.push('/question/f3')
  } else if (part_e.value) {
    router.push('/question/e1')
  } else if (part_d.value) {
    router.push('/question/d3')
  } else if (part_c.value) {
    router.push('/question/c5')
  } else if (part_b.value) {
    router.push('/question/b7')
  } else {
    router.push('/question/a4')
  }
}

// 提交问卷
const submitSurveyLocal = async () => {
  try {
    // 设置提交状态，显示加载动画
    submitting.value = true
    
    // 设置结束时间到Vuex
    store.commit('updateSurveyMeta', {
      end_time: new Date().toISOString()
    })
    
    // 获取完整问卷数据
    const fullSurveyData = store.getters.getFullSurveyData
    
    // 调用API提交问卷数据
    const response = await apiSubmitSurvey(fullSurveyData)
    
    // 提交成功，跳转到建议页面
    router.push('/recommendation')
    
  } catch (error) {
    console.error('提交失败：', error)
    alert('提交失败，请稍后重试')
    submitting.value = false
  } finally {
    // 确保无论成功还是失败都重置提交状态
    submitting.value = false
  }
}

// 前往完成页
const goToComplete = () => {
  router.push('/complete')
}
</script>

<style scoped>
.survey-summary {
  margin: 20px 0;
}

.section-summary {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.section-summary:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section-summary h4 {
  margin-bottom: 12px;
  color: var(--primary-color);
}

.section-summary p {
  margin-bottom: 8px;
  font-size: 14px;
  line-height: 1.6;
}

.success-message {
  margin-top: 30px;
  padding: 30px;
  background-color: rgba(52, 199, 89, 0.1);
  border: 2px solid var(--success-color);
  border-radius: 16px;
  text-align: center;
}

.success-icon {
  width: 64px;
  height: 64px;
  background-color: var(--success-color);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  margin: 0 auto 20px;
}

.success-message h3 {
  color: var(--success-color);
  margin-bottom: 20px;
}

.result-content {
  margin-bottom: 30px;
  font-size: 16px;
  line-height: 1.8;
  white-space: pre-line;
}

/* 提交加载状态样式 */
.submitting-container {
  margin-top: 30px;
  text-align: center;
  padding: 40px 0;
}

.submitting-text {
  margin-top: 20px;
  font-size: 16px;
  color: var(--primary-color);
}
</style>