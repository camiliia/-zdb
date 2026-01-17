import axios from 'axios'

// 创建axios实例，使用明确的后端API地址
const api = axios.create({
  baseURL: 'http://159.75.37.44:8082',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: false
})

const AUTH_KEY_STORAGE_KEY = 'survey_authKey'

// 请求拦截器
api.interceptors.request.use(
  config => {
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    console.error('API请求错误:', error)
    let errorMessage = '网络异常，请稍后重试'
    
    if (error.response) {
      const { status, data } = error.response
      
      switch (status) {
        case 400:
          errorMessage = data.message || '请求参数错误'
          break
        case 401:
          errorMessage = '未授权，请重新登录'
          break
        case 403:
          errorMessage = '拒绝访问'
          break
        case 404:
          errorMessage = '请求的资源不存在'
          break
        case 500:
          errorMessage = '服务器内部错误'
          break
        default:
          errorMessage = `请求失败 (${status})`
      }
    } else if (error.request) {
      errorMessage = '服务器无响应，请稍后重试'
    }
    
    return Promise.reject(new Error(errorMessage))
  }
)

// 直接调用真实API，不使用模拟数据

const generateAuthKey = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}_${Math.random().toString(36).slice(2, 10)}`
}

export const getAuthKey = () => {
  try {
    const existing = localStorage.getItem(AUTH_KEY_STORAGE_KEY)
    if (existing) return existing
    const created = generateAuthKey()
    localStorage.setItem(AUTH_KEY_STORAGE_KEY, created)
    return created
  } catch (err) {
    return generateAuthKey()
  }
}

export const resetAuthKey = () => {
  try {
    const newKey = generateAuthKey()
    localStorage.setItem(AUTH_KEY_STORAGE_KEY, newKey)
    return newKey
  } catch (err) {
    const newKey = generateAuthKey()
    try {
      localStorage.setItem(AUTH_KEY_STORAGE_KEY, newKey)
    } catch (_) {}
    return newKey
  }
}

const normalizeSurveySubmission = (surveySubmissionOrData) => {
  if (typeof surveySubmissionOrData === 'string') return surveySubmissionOrData
  return JSON.stringify(surveySubmissionOrData ?? {})
}

const buildSurveyPayload = (surveySubmissionOrData, authKey) => {
  return {
    surveySubmission: normalizeSurveySubmission(surveySubmissionOrData),
    authKey: authKey || getAuthKey()
  }
}

// 提交问卷数据（非流式）
export const submitSurvey = async (surveySubmissionOrData, authKey) => {
  return await api.post('/getSurvey', buildSurveyPayload(surveySubmissionOrData, authKey))
}

export const getSurveyHistory = async (authKey) => {
  const key = authKey || getAuthKey()
  return await api.get(`/survey/${encodeURIComponent(key)}`)
}

// 提交问卷数据（流式响应）
export const submitSurveyStream = (surveySubmissionOrData, onChunk, onComplete, onError, authKey) => {
  const base = (api.defaults.baseURL || '').toString().replace(/\/$/, '')
  const url = `${base}/getSurvey`
  const payload = buildSurveyPayload(surveySubmissionOrData, authKey)
  
  console.log('开始流式请求')
  
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload),
    credentials: 'omit'
  })
  .then(response => {
    console.log('响应开始:', response)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    // 确保响应支持流式处理
    if (!response.body) {
      throw new Error('Response body is not readable')
    }
    
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let sseBuffer = '' // 存储未处理的SSE消息
    let accumulatedContent = '' // 存储已处理的累积内容
    let isComplete = false
    
    // 定义处理数据的函数
    const processSSEData = (chunk) => {
      if (chunk) {
        // 解码并添加到SSE缓冲区
        sseBuffer += decoder.decode(chunk, { stream: true })
        
        // 处理完整的SSE消息
        let boundaryIndex
        while ((boundaryIndex = sseBuffer.indexOf('\n\n')) !== -1) {
          const message = sseBuffer.slice(0, boundaryIndex)
          sseBuffer = sseBuffer.slice(boundaryIndex + 2)
          
          // 解析SSE消息，移除data:前缀
          const processedMessage = message
            .split('\n')
            .map(line => {
              // 移除行首的data:前缀
              const dataMatch = line.match(/^\s*data:\s*(.*)$/i)
              return dataMatch ? dataMatch[1] : line
            })
            .filter(line => line.trim() !== '')
            .join('\n')
          
          if (processedMessage) {
            accumulatedContent += processedMessage
            // 立即调用回调函数，传递完整的累积内容
            // TypewriterText组件会自动处理打字机效果
            onChunk(accumulatedContent, accumulatedContent)
          }
        }
      }
    }
    
    // 读取数据的函数
    const read = () => {
      return reader.read().then(({ done, value }) => {
        processSSEData(value)
        
        if (done) {
          isComplete = true
          // 处理剩余的SSE缓冲区内容
          if (sseBuffer.trim()) {
            const processedMessage = sseBuffer
              .split('\n')
              .map(line => {
                const dataMatch = line.match(/^\s*data:\s*(.*)$/i)
                return dataMatch ? dataMatch[1] : line
              })
              .filter(line => line.trim() !== '')
              .join('\n')
            
            if (processedMessage) {
              accumulatedContent += processedMessage
              onChunk(accumulatedContent, accumulatedContent)
            }
          }
          
          console.log('流式请求完成，总内容长度:', accumulatedContent.length)
          onComplete(accumulatedContent)
          return
        }
        
        // 继续读取
        return read()
      })
    }
    
    // 开始读取
    return read()
  })
  .catch(error => {
    console.error('流式请求错误:', error)
    if (typeof onError === 'function') {
      onError(error)
    }
  })
}

// 整合为surveyApi对象
export const surveyApi = {
  submitSurvey,
  submitSurveyStream,
  getSurveyHistory,
  getAuthKey,
  resetAuthKey
}
