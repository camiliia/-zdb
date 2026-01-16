import axios from 'axios'

// 创建axios实例
const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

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

// 提交问卷数据（非流式）
export const submitSurvey = async (data) => {
  return await api.post('/getSurvey', data)
}

// 提交问卷数据（流式响应）
export const submitSurveyStream = (data, onChunk, onComplete, onError) => {
  const baseUrl = import.meta.env.VITE_APP_API_BASE_URL || '/api'
  const url = `${baseUrl}/getSurvey`
  
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data)
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let result = ''
    
    const processChunk = ({ done, value }) => {
      if (done) {
        onComplete(result)
        return
      }
      
      const chunk = decoder.decode(value, { stream: true })
      result += chunk
      onChunk(chunk, result)
      reader.read().then(processChunk).catch(onError)
    }
    
    reader.read().then(processChunk).catch(onError)
  })
  .catch(error => {
    console.error('流式请求错误:', error)
    onError(error)
  })
}

// 整合为surveyApi对象
export const surveyApi = {
  submitSurvey,
  submitSurveyStream
}
