import { createStore } from 'vuex'

// 从localStorage加载状态
const loadState = () => {
  try {
    const serializedState = localStorage.getItem('survey_state')
    if (serializedState === null) {
      return undefined
    }
    return JSON.parse(serializedState)
  } catch (err) {
    console.error('无法从localStorage加载状态:', err)
    return undefined
  }
}

// 保存状态到localStorage
const saveState = (state) => {
  try {
    const serializedState = JSON.stringify(state)
    localStorage.setItem('survey_state', serializedState)
  } catch (err) {
    console.error('无法保存状态到localStorage:', err)
  }
}

export default createStore({
  plugins: [
    (store) => {
      // 初始化时从localStorage加载状态
      const savedState = loadState()
      if (savedState) {
        store.replaceState(savedState)
      }
      
      // 监听状态变化，保存到localStorage
      store.subscribe((mutation, state) => {
        // 不保存重置操作
        if (mutation.type !== 'resetSurveyData') {
          saveState(state)
        }
      })
    }
  ],
  state: {
    // 错误信息
    error: {
      message: '',
      type: ''
    },
    // 问卷元数据
    survey_meta: {
      start_time: new Date().toISOString(),
      end_time: '',
      source: 'wechat_link'
    },
    // 跑步机进度
    treadmill: {
      progress: 0,
      questionType: 'single'
    },
    // A部分：基础认知
    part_a: {
      a1_pressure_level: null,
      a2_pressure_sources: [],
      a2_pressure_source_other: '',
      a3_healing_associations: [],
      a3_association_other: '',
      a4_experience_type: null
    },
    // B部分：商业疗愈
    part_b: null,
    // C部分：社群疗愈
    part_c: null,
    // D部分：模式对比
    part_d: {
      d1_cognition: {
        commercial_relax: null,
        community_support: null,
        combination_ideal: null
      },
      d2_preference: null,
      d2_reasons: [],
      d2_reason_other: '',
      d3_interests: {
        workshop_plus_group: null,
        group_incubate_product: null,
        membership_space: null
      }
    },
    // E部分：AI输入
    part_e: {
      e1_emotion_text: ''
    },
    // F部分：背景信息
    part_f: {
      f1_birth_year: null,
      f1_gender: null,
      f1_education: null,
      f1_job: null,
      f1_job_other: '',
      f1_income: null,
      f2_duration_in_mianyang: null,
      f2_district: '',
      f2_living_status: null,
      f2_social_app_time: null,
      f3_values: {
        try_new: null,
        price_sensitive: null,
        health_priority: null
      }
    },
    // 当前问题进度
    currentQuestion: ''
  },
  getters: {
    // 获取完整问卷数据
    getFullSurveyData: (state) => {
      // 确保B部分和C部分有默认结构
      const defaultPartB = {
        b0_types: [],
        b0_type_other: '',
        b1_frequency: null,
        b1_budget: null,
        b2_channels: [],
        b2_channel_other: '',
        b3_decision_factors: [],
        b4_ratings: {
          environment: null,
          professionalism: null,
          process: null,
          immediate_effect: null,
          long_term_effect: null,
          cost_performance: null
        },
        b5_participation_form: null,
        b6_psychology: {
          investment: null,
          luxury: null,
          stigma: null
        },
        b7_pain_points: [],
        b7_pain_point_other: ''
      }
      
      const defaultPartC = {
        c0_activities: [],
        c0_activity_other: '',
        c1_motives: [],
        c1_frequency: null,
        c2_ratings: {
          openness: null,
          quality: null,
          trust: null,
          support: null,
          leadership: null
        },
        c3_roles: [],
        c4_advantage: null,
        c4_advantage_other: '',
        c4_challenge: null,
        c4_challenge_other: '',
        c5_price_limit: null,
        c5_payment_attitude: null
      }
      
      return {
        survey_meta: state.survey_meta,
        part_a: state.part_a,
        part_b: state.part_b || defaultPartB,
        part_c: state.part_c || defaultPartC,
        part_d: state.part_d,
        part_e: state.part_e,
        part_f: state.part_f
      }
    },
    // 检查A4是否已经回答
    isA4Answered: (state) => {
      return state.part_a.a4_experience_type !== null
    },
    // 根据A4答案判断是否显示B部分
    showPartB: (state) => {
      const type = state.part_a.a4_experience_type
      return type === 'commercial_only' || type === 'both'
    },
    // 根据A4答案判断是否显示C部分
    showPartC: (state) => {
      const type = state.part_a.a4_experience_type
      return type === 'community_only' || type === 'both'
    }
  },
  mutations: {
    // 更新问卷元数据
    updateSurveyMeta(state, payload) {
      state.survey_meta = { ...state.survey_meta, ...payload }
    },
    // 更新A部分数据
    updatePartA(state, payload) {
      state.part_a = { ...state.part_a, ...payload }
    },
    // 更新跑步机状态
    updateTreadmill(state, payload) {
      state.treadmill = { ...state.treadmill, ...payload }
    },
    // 初始化B部分
    initPartB(state) {
      state.part_b = {
        b0_types: [],
        b0_type_other: '',
        b1_frequency: null,
        b1_budget: null,
        b2_channels: [],
        b2_channel_other: '',
        b3_decision_factors: [],
        b4_ratings: {
          environment: null,
          professionalism: null,
          process: null,
          immediate_effect: null,
          long_term_effect: null,
          cost_performance: null
        },
        b5_participation_form: null,
        b6_psychology: {
          investment: null,
          luxury: null,
          stigma: null
        },
        b7_pain_points: [],
        b7_pain_point_other: ''
      }
    },
    // 更新B部分数据
    updatePartB(state, payload) {
      if (state.part_b === null) {
        this.commit('initPartB')
      }
      state.part_b = { ...state.part_b, ...payload }
    },
    // 初始化C部分
    initPartC(state) {
      state.part_c = {
        c0_activities: [],
        c0_activity_other: '',
        c1_motives: [],
        c1_frequency: null,
        c2_ratings: {
          openness: null,
          quality: null,
          trust: null,
          support: null,
          leadership: null
        },
        c3_roles: [],
        c4_advantage: null,
        c4_advantage_other: '',
        c4_challenge: null,
        c4_challenge_other: '',
        c5_price_limit: null,
        c5_payment_attitude: null
      }
    },
    // 更新C部分数据
    updatePartC(state, payload) {
      if (state.part_c === null) {
        this.commit('initPartC')
      }
      state.part_c = { ...state.part_c, ...payload }
    },
    // 更新D部分数据
    updatePartD(state, payload) {
      state.part_d = { ...state.part_d, ...payload }
    },
    // 更新D1评分
    updateD1Cognition(state, payload) {
      state.part_d.d1_cognition = { ...state.part_d.d1_cognition, ...payload }
    },
    // 更新D3兴趣评分
    updateD3Interests(state, payload) {
      state.part_d.d3_interests = { ...state.part_d.d3_interests, ...payload }
    },
    // 更新E部分数据
    updatePartE(state, payload) {
      state.part_e = { ...state.part_e, ...payload }
    },
    // 更新F部分数据
    updatePartF(state, payload) {
      state.part_f = { ...state.part_f, ...payload }
    },
    // 更新F3价值观评分
    updateF3Values(state, payload) {
      state.part_f.f3_values = { ...state.part_f.f3_values, ...payload }
    },
    // 更新当前问题
    updateCurrentQuestion(state, question) {
      state.currentQuestion = question
    },
    // 设置错误信息
    setError(state, payload) {
      state.error = { ...state.error, ...payload }
    },
    // 重置问卷数据
    resetSurveyData(state) {
      const newState = {
        ...this.state,
        error: {
          message: '',
          type: ''
        },
        survey_meta: {
          start_time: new Date().toISOString(),
          end_time: '',
          source: 'wechat_link'
        },
        part_a: {
          a1_pressure_level: null,
          a2_pressure_sources: [],
          a2_pressure_source_other: '',
          a3_healing_associations: [],
          a3_association_other: '',
          a4_experience_type: null
        },
        part_b: null,
        part_c: null,
        part_d: {
          d1_cognition: {
            commercial_relax: null,
            community_support: null,
            combination_ideal: null
          },
          d2_preference: null,
          d2_reasons: [],
          d2_reason_other: '',
          d3_interests: {
            workshop_plus_group: null,
            group_incubate_product: null,
            membership_space: null
          }
        },
        part_e: {
          e1_emotion_text: ''
        },
        part_f: {
          f1_birth_year: null,
          f1_gender: null,
          f1_education: null,
          f1_job: null,
          f1_job_other: '',
          f1_income: null,
          f2_duration_in_mianyang: null,
          f2_district: '',
          f2_living_status: null,
          f2_social_app_time: null,
          f3_values: {
            try_new: null,
            price_sensitive: null,
            health_priority: null
          }
        },
        currentQuestion: ''
      }
      
      this.replaceState(newState)
      
      // 清除localStorage中的数据
      try {
        localStorage.removeItem('survey_state')
      } catch (err) {
        console.error('无法清除localStorage:', err)
      }
    }
  },
  actions: {
    // 提交问卷数据
    submitSurvey({ commit, state }, apiUrl) {
      return new Promise((resolve, reject) => {
        // 设置结束时间
        commit('updateSurveyMeta', {
          end_time: new Date().toISOString()
        })
        
        // 获取完整数据
        const surveyData = {
          survey_meta: state.survey_meta,
          part_a: state.part_a,
          part_b: state.part_b,
          part_c: state.part_c,
          part_d: state.part_d,
          part_e: state.part_e,
          part_f: state.part_f
        }
        
        // 这里将在api.js中实现实际的提交逻辑
        resolve(surveyData)
      })
    }
  },
  modules: {
  }
})
