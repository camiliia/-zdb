<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="100" questionType="single" />
      
      
      <h3>F1. 基本信息：</h3>
      
      <div class="form-container">
        <!-- 出生年份 -->
        <div class="form-group">
          <label class="form-label">出生年份：<span class="required">*</span></label>
          <input
            type="number"
            class="text-input"
            placeholder="请输入出生年份（如：1995）"
            v-model="formData.birth_year"
            min="1950"
            max="2025"
          />
        </div>
        
        <!-- 性别 -->
        <div class="form-group">
          <label class="form-label">性别：<span class="required">*</span></label>
          <QuestionRadio
            ref="genderRef"
            :question="genderQuestion"
            v-model="formData.gender"
          />
        </div>
        
        <!-- 最高学历 -->
        <div class="form-group">
          <label class="form-label">最高学历：<span class="required">*</span></label>
          <QuestionRadio
            ref="educationRef"
            :question="educationQuestion"
            v-model="formData.education"
          />
        </div>
        
        <!-- 当前身份 -->
        <div class="form-group">
          <label class="form-label">当前身份：<span class="required">*</span></label>
          <QuestionRadio
            ref="jobRef"
            :question="jobQuestion"
            v-model="formData.job"
          />
          
          <!-- 其他职业输入框 -->
          <div v-if="formData.job === 'other'" class="other-input">
            <input
              type="text"
              class="text-input"
              placeholder="请输入您的职业"
              v-model="formData.job_other"
            />
          </div>
        </div>
        
        <!-- 个人月收入/生活费 -->
        <div class="form-group">
          <label class="form-label">个人月收入（或生活费）：<span class="required">*</span></label>
          <QuestionRadio
            ref="incomeRef"
            :question="incomeQuestion"
            v-model="formData.income"
          />
        </div>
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
import QuestionRadio from '../../components/QuestionRadio.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const genderRef = ref(null)
const educationRef = ref(null)
const jobRef = ref(null)
const incomeRef = ref(null)

// 性别问题配置
const genderQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '男', value: 'male' },
    { label: '女', value: 'female' },
    { label: '其他', value: 'other' }
  ]
})

// 学历问题配置
const educationQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '高中/中专及以下', value: 'high_school' },
    { label: '大专', value: 'college' },
    { label: '本科', value: 'undergraduate' },
    { label: '硕士及以上', value: 'graduate' }
  ]
})

// 职业问题配置
const jobQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '企业职员（普通）', value: 'enterprise_staff' },
    { label: '企业职员（管理岗）', value: 'manager' },
    { label: '专业人士', value: 'professional' },
    { label: '公务员/事业单位', value: 'civil_servant' },
    { label: '在校学生', value: 'student' },
    { label: '个体工商户/创业者', value: 'entrepreneur' },
    { label: '自由职业者', value: 'freelancer' },
    { label: '其他', value: 'other' }
  ]
})

// 收入问题配置
const incomeQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '3000元及以下', value: '0-3000' },
    { label: '3001-5000元', value: '3001-5000' },
    { label: '5001-8000元', value: '5001-8000' },
    { label: '8001-12000元', value: '8001-12000' },
    { label: '12001-20000元', value: '12001-20000' },
    { label: '20000元以上', value: '20000+' }
  ]
})

// 从Vuex中恢复之前保存的答案
const savedF1 = store.state.part_f || {}

// 表单数据
const formData = reactive({
  birth_year: savedF1.f1_birth_year || null,
  gender: savedF1.f1_gender || null,
  education: savedF1.f1_education || null,
  job: savedF1.f1_job || null,
  job_other: savedF1.f1_job_other || '',
  income: savedF1.f1_income || null
})

// 错误信息
const error = ref('')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_f) {
    store.commit('initPartF')
  }
  
  store.commit('updatePartF', {
    f1_birth_year: formData.birth_year ? Number(formData.birth_year) : null,
    f1_gender: formData.gender,
    f1_education: formData.education,
    f1_job: formData.job,
    f1_job_other: formData.job_other,
    f1_income: formData.income
  })
  
  // 跳转到上一题
  router.push('/question/e1')
}

// 验证出生年份
const validateBirthYear = () => {
  if (!formData.birth_year || formData.birth_year < 1950 || formData.birth_year > 2025) {
    error.value = '请输入有效的出生年份（1950-2025）'
    return false
  }
  return true
}

// 下一题
const nextQuestion = () => {
  // 验证所有答案
  error.value = ''
  
  // 验证出生年份
  if (!validateBirthYear()) return
  
  // 验证其他问题
  if (!genderRef.value.validate()) return
  if (!educationRef.value.validate()) return
  if (!jobRef.value.validate()) return
  if (!incomeRef.value.validate()) return
  
  // 保存答案
  store.commit('updatePartF', {
    f1_birth_year: Number(formData.birth_year),
    f1_gender: formData.gender,
    f1_education: formData.education,
    f1_job: formData.job,
    f1_job_other: formData.job_other,
    f1_income: formData.income
  })
  
  // 跳转到下一题
  router.push('/question/f2')
}
</script>

<style scoped>
.form-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  margin-bottom: 10px;
}

.form-label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--dark-text);
}

.error-text {
  text-align: center;
  margin: 10px 0;
}
</style>
