import { createRouter, createWebHistory } from 'vue-router'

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
  history: createWebHistory(),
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

// 导航守卫 - 更新跑步机进度
router.beforeEach((to, from, next) => {
  // 导入store
  import('../store').then(({ default: store }) => {
    const pageProgressConfig = pageProgress[to.name]
    if (pageProgressConfig) {
      store.commit('updateTreadmill', {
        progress: pageProgressConfig.progress,
        questionType: pageProgressConfig.questionType
      })
    }
    next()
  })
})

// 全局路由错误处理
router.onError((error) => {
  console.error('路由导航错误:', error)
  // 可以在这里添加更友好的错误处理，比如跳转到错误页面
  // 或者显示全局错误提示
})

export default router
