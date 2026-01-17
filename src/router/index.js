import { createRouter, createWebHashHistory } from 'vue-router'
import { getCookie, hasCompletedSurvey } from '../utils/cookie'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../pages/Home.vue')
  },
  // A部分
  {
    path: '/question/a1',
    name: 'A1',
    component: () => import('../pages/question/A1.vue')
  },
  {
    path: '/question/a2',
    name: 'A2',
    component: () => import('../pages/question/A2.vue')
  },
  {
    path: '/question/a3',
    name: 'A3',
    component: () => import('../pages/question/A3.vue')
  },
  {
    path: '/question/a4',
    name: 'A4',
    component: () => import('../pages/question/A4.vue')
  },
  // B部分
  {
    path: '/question/b0',
    name: 'B0',
    component: () => import('../pages/question/B0.vue')
  },
  {
    path: '/question/b1',
    name: 'B1',
    component: () => import('../pages/question/B1.vue')
  },
  {
    path: '/question/b2',
    name: 'B2',
    component: () => import('../pages/question/B2.vue')
  },
  {
    path: '/question/b3',
    name: 'B3',
    component: () => import('../pages/question/B3.vue')
  },
  {
    path: '/question/b4',
    name: 'B4',
    component: () => import('../pages/question/B4.vue')
  },
  {
    path: '/question/b5',
    name: 'B5',
    component: () => import('../pages/question/B5.vue')
  },
  {
    path: '/question/b6',
    name: 'B6',
    component: () => import('../pages/question/B6.vue')
  },
  {
    path: '/question/b7',
    name: 'B7',
    component: () => import('../pages/question/B7.vue')
  },
  // C部分
  {
    path: '/question/c0',
    name: 'C0',
    component: () => import('../pages/question/C0.vue')
  },
  {
    path: '/question/c1',
    name: 'C1',
    component: () => import('../pages/question/C1.vue')
  },
  {
    path: '/question/c2',
    name: 'C2',
    component: () => import('../pages/question/C2.vue')
  },
  {
    path: '/question/c3',
    name: 'C3',
    component: () => import('../pages/question/C3.vue')
  },
  {
    path: '/question/c4',
    name: 'C4',
    component: () => import('../pages/question/C4.vue')
  },
  {
    path: '/question/c5',
    name: 'C5',
    component: () => import('../pages/question/C5.vue')
  },
  // D部分
  {
    path: '/question/d1',
    name: 'D1',
    component: () => import('../pages/question/D1.vue')
  },
  {
    path: '/question/d2',
    name: 'D2',
    component: () => import('../pages/question/D2.vue')
  },
  {
    path: '/question/d3',
    name: 'D3',
    component: () => import('../pages/question/D3.vue')
  },
  // E部分
  {
    path: '/question/e1',
    name: 'E1',
    component: () => import('../pages/question/E1.vue')
  },
  // F部分
  {
    path: '/question/f1',
    name: 'F1',
    component: () => import('../pages/question/F1.vue')
  },
  {
    path: '/question/f2',
    name: 'F2',
    component: () => import('../pages/question/F2.vue')
  },
  {
    path: '/question/f3',
    name: 'F3',
    component: () => import('../pages/question/F3.vue')
  },
  // 提交页
  {
    path: '/submit',
    name: 'Submit',
    component: () => import('../pages/Submit.vue')
  },
  // 建议页
  {
    path: '/recommendation',
    name: 'Recommendation',
    component: () => import('../pages/Recommendation.vue')
  },
  // 完成页
  {
    path: '/complete',
    name: 'Complete',
    component: () => import('../pages/Complete.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 页面进度映射表
const pageProgress = {
  // A部分
  A1: { progress: 5, questionType: 'single' },
  A2: { progress: 15, questionType: 'multiple' },
  A3: { progress: 20, questionType: 'multiple' },
  A4: { progress: 25, questionType: 'single' },
  // B部分
  B0: { progress: 20, questionType: 'multiple' },
  B1: { progress: 30, questionType: 'single' },
  B2: { progress: 35, questionType: 'multiple' },
  B3: { progress: 40, questionType: 'single' },
  B4: { progress: 45, questionType: 'single' },
  B5: { progress: 50, questionType: 'single' },
  B6: { progress: 55, questionType: 'single' },
  B7: { progress: 55, questionType: 'multiple' },
  // C部分
  C0: { progress: 60, questionType: 'multiple' },
  C1: { progress: 65, questionType: 'multiple' },
  C2: { progress: 75, questionType: 'single' },
  C3: { progress: 75, questionType: 'multiple' },
  C4: { progress: 85, questionType: 'single' },
  C5: { progress: 90, questionType: 'single' },
  // D部分
  D1: { progress: 95, questionType: 'single' },
  D2: { progress: 97.5, questionType: 'single' },
  D3: { progress: 100, questionType: 'single' },
  // E部分
  E1: { progress: 100, questionType: 'single' },
  // F部分
  F1: { progress: 100, questionType: 'single' },
  F2: { progress: 100, questionType: 'single' },
  F3: { progress: 100, questionType: 'single' }
}

// 检查问卷是否完整
const validateSurveyCompletion = (surveyData) => {
  let missingFields = []
  
  // 验证A部分（基础认知）
  if (!surveyData.part_a.a1_pressure_level) {
    missingFields.push('A1')
  }
  if (!surveyData.part_a.a4_experience_type) {
    missingFields.push('A4')
  }
  
  // 根据A4答案验证B部分（商业疗愈）
  if ((surveyData.part_a.a4_experience_type === 'commercial_only' || surveyData.part_a.a4_experience_type === 'both')) {
    if (surveyData.part_b.b0_types.length === 0) {
      missingFields.push('B0')
    }
    if (!surveyData.part_b.b1_frequency) {
      missingFields.push('B1')
    }
    if (!surveyData.part_b.b1_budget) {
      missingFields.push('B1_budget')
    }
    if (surveyData.part_b.b2_channels.length === 0) {
      missingFields.push('B2')
    }
    if (surveyData.part_b.b3_decision_factors.length === 0) {
      missingFields.push('B3')
    }
    // 验证评分项
    for (const [key, value] of Object.entries(surveyData.part_b.b4_ratings)) {
      if (value === null) {
        missingFields.push('B4')
        break
      }
    }
  }
  
  // 根据A4答案验证C部分（社群疗愈）
  if ((surveyData.part_a.a4_experience_type === 'community_only' || surveyData.part_a.a4_experience_type === 'both')) {
    if (surveyData.part_c.c0_activities.length === 0) {
      missingFields.push('C0')
    }
    if (surveyData.part_c.c1_motives.length === 0) {
      missingFields.push('C1')
    }
    if (!surveyData.part_c.c1_frequency) {
      missingFields.push('C1_frequency')
    }
    // 验证评分项
    for (const [key, value] of Object.entries(surveyData.part_c.c2_ratings)) {
      if (value === null) {
        missingFields.push('C2')
        break
      }
    }
  }
  
  // 验证D部分（模式对比）
  for (const [key, value] of Object.entries(surveyData.part_d.d1_cognition)) {
    if (value === null) {
      missingFields.push('D1')
      break
    }
  }
  if (!surveyData.part_d.d2_preference) {
    missingFields.push('D2')
  }
  if (surveyData.part_d.d2_reasons.length === 0) {
    missingFields.push('D2_reasons')
  }
  for (const [key, value] of Object.entries(surveyData.part_d.d3_interests)) {
    if (value === null) {
      missingFields.push('D3')
      break
    }
  }
  
  // 验证F部分（背景信息）
  if (!surveyData.part_f.f1_birth_year) {
    missingFields.push('F1')
  }
  if (!surveyData.part_f.f1_gender) {
    missingFields.push('F1_gender')
  }
  if (!surveyData.part_f.f1_education) {
    missingFields.push('F1_education')
  }
  if (!surveyData.part_f.f1_job) {
    missingFields.push('F1_job')
  }
  if (!surveyData.part_f.f1_income) {
    missingFields.push('F1_income')
  }
  if (!surveyData.part_f.f2_duration_in_mianyang) {
    missingFields.push('F2')
  }
  if (!surveyData.part_f.f2_district) {
    missingFields.push('F2_district')
  }
  if (!surveyData.part_f.f2_living_status) {
    missingFields.push('F2_living_status')
  }
  if (!surveyData.part_f.f2_social_app_time) {
    missingFields.push('F2_social_app_time')
  }
  for (const [key, value] of Object.entries(surveyData.part_f.f3_values)) {
    if (value === null) {
      missingFields.push('F3')
      break
    }
  }
  
  return missingFields.length === 0
}

// 导航守卫 - 更新跑步机进度和Cookie检查
router.beforeEach((to, from, next) => {
  // 导入store
  import('../store').then(({ default: store }) => {
    // 更新跑步机进度
    const pageProgressConfig = pageProgress[to.name]
    if (pageProgressConfig) {
      store.commit('updateTreadmill', {
        progress: pageProgressConfig.progress,
        questionType: pageProgressConfig.questionType
      })
    }
    
    // 检查用户是否一道题都没有做
    const surveyData = store.getters.getFullSurveyData
    const hasStartedSurvey = () => {
      // 检查A部分是否有回答
      if (surveyData.part_a.a1_pressure_level !== null) return true
      if (surveyData.part_a.a4_experience_type !== null) return true
      // 检查其他部分是否有初始化或回答
      return !!surveyData.part_b || !!surveyData.part_c
    }

    const isSharedRecommendation = (() => {
      if (to.path !== '/recommendation') return false
      const key = typeof to.query.authKey === 'string' ? to.query.authKey.trim() : ''
      return !!key
    })()
    
    // 如果用户访问的不是首页，且一道题都没有做，重定向到首页
    if (to.path !== '/' && !hasStartedSurvey() && !isSharedRecommendation) {
      console.log('用户未开始填写问卷，重定向到首页')
      next('/')
      return
    }
    
    // 如果用户访问推荐页面，检查问卷是否完整
    if (to.path === '/recommendation' && !hasCompletedSurvey() && !isSharedRecommendation) {
      // 检查问卷是否完整
      if (!validateSurveyCompletion(surveyData)) {
        console.log('问卷未完成，重定向到首页')
        next('/')
        return
      }
    }
    
    const forceFill = to.query && to.query.forceFill === '1'

    // Cookie检查逻辑
    // 如果用户已完成问卷且访问首页，重定向到建议页面
    if (hasCompletedSurvey() && to.path === '/' && !forceFill) {
      console.log('用户已完成问卷，重定向到建议页面')
      next('/recommendation')
    } else {
      // 否则继续正常导航
      next()
    }
  })
})

// 全局路由错误处理
router.onError((error) => {
  console.error('路由导航错误:', error)
  // 可以在这里添加更友好的错误处理，比如跳转到错误页面
  // 或者显示全局错误提示
})

export default router
