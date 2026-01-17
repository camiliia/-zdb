<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="100" questionType="single" />
      
      
      <h3>F2. 本地情况与习惯：</h3>
      
      <div class="form-container">
        <!-- 在绵阳时长 -->
        <div class="form-group">
          <label class="form-label">在绵阳时长：<span class="required">*</span></label>
          <QuestionRadio
            ref="durationRef"
            :question="durationQuestion"
            v-model="formData.duration"
          />
        </div>
        
        <!-- 主要活动区/县 -->
        <div class="form-group">
          <label class="form-label">主要活动区/县：<span class="required">*</span></label>
          <select
            class="text-input"
            v-model="formData.district"
          >
            <option value="">请选择区/县</option>
            <option value="涪城区">涪城区</option>
            <option value="游仙区">游仙区</option>
            <option value="安州区">安州区</option>
            <option value="江油市">江油市</option>
            <option value="三台县">三台县</option>
            <option value="梓潼县">梓潼县</option>
            <option value="盐亭县">盐亭县</option>
            <option value="平武县">平武县</option>
            <option value="北川羌族自治县">北川羌族自治县</option>
          </select>
        </div>
        
        <!-- 居住情况 -->
        <div class="form-group">
          <label class="form-label">居住情况：<span class="required">*</span></label>
          <QuestionRadio
            ref="livingRef"
            :question="livingQuestion"
            v-model="formData.living"
          />
        </div>
        
        <!-- 日均使用社交APP时长 -->
        <div class="form-group">
          <label class="form-label">日均使用小红书、抖音等社交APP时长：<span class="required">*</span></label>
          <QuestionRadio
            ref="appTimeRef"
            :question="appTimeQuestion"
            v-model="formData.appTime"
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
const durationRef = ref(null)
const livingRef = ref(null)
const appTimeRef = ref(null)

// 在绵阳时长问题配置
const durationQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '少于6个月', value: 'less_than_6_months' },
    { label: '6个月-2年', value: '6_months_to_2_years' },
    { label: '2年以上', value: '2_years_plus' },
    { label: '绵阳本地人', value: 'native' }
  ]
})

// 居住情况问题配置
const livingQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '独居', value: 'alone' },
    { label: '与家人同住', value: 'with_family' },
    { label: '与朋友/室友合租', value: 'with_roommates' },
    { label: '其他', value: 'other' }
  ]
})

// 社交APP时长问题配置
const appTimeQuestion = reactive({
  title: '',
  required: true,
  options: [
    { label: '少于1小时', value: 'less_than_1h' },
    { label: '1-2小时', value: '1-2h' },
    { label: '2-3小时', value: '2-3h' },
    { label: '3小时以上', value: '3h_plus' }
  ]
})

// 从Vuex中恢复之前保存的答案
const savedF2 = store.state.part_f || {}

// 表单数据
const formData = reactive({
  duration: savedF2.f2_duration_in_mianyang || null,
  district: savedF2.f2_district || '',
  living: savedF2.f2_living_status || null,
  appTime: savedF2.f2_social_app_time || null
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
    f2_duration_in_mianyang: formData.duration,
    f2_district: formData.district.trim(),
    f2_living_status: formData.living,
    f2_social_app_time: formData.appTime
  })
  
  // 跳转到上一题
  router.push('/question/f1')
}

// 验证区县
const validateDistrict = () => {
  if (!formData.district.trim()) {
    error.value = '请输入主要活动区/县'
    return false
  }
  return true
}

// 下一题
const nextQuestion = () => {
  // 验证所有答案
  error.value = ''
  
  // 验证区县
  if (!validateDistrict()) return
  
  // 验证其他问题
  if (!durationRef.value.validate()) return
  if (!livingRef.value.validate()) return
  if (!appTimeRef.value.validate()) return
  
  // 保存答案
  store.commit('updatePartF', {
    f2_duration_in_mianyang: formData.duration,
    f2_district: formData.district.trim(),
    f2_living_status: formData.living,
    f2_social_app_time: formData.appTime
  })
  
  // 跳转到最后一题
  router.push('/question/f3')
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
