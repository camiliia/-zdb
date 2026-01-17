<template>
  <div class="container zootopia-bg">
    <div class="card zootopia-card">
      <div class="recommendation-header">
        <h1>✨ 您的专属疗愈建议 ✨</h1>
        <div class="subtitle">{{ isSharedView ? '这是一份分享的疗愈建议，你也可以生成自己的' : '基于您的回答，为您量身定制' }}</div>
      </div>
      
      <!-- 错误提示 -->
      <div v-if="errorMessage" class="error-alert">
        <div class="error-content">
          <span class="error-icon">⚠️</span>
          <span class="error-text">{{ errorMessage }}</span>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-if="error" class="error-container">
        <div class="error-icon">⚠️</div>
        <div class="error-text">{{ errorMessage }}</div>
        <button v-if="isSharedView" class="button button-primary" @click="goToHome">
          立即填写
        </button>
        <button v-else class="button button-primary" @click="retry">
          重新生成
        </button>
      </div>
      
      <!-- 建议内容 -->
      <div v-else class="recommendation-content">
        <div class="content-section">
          <div class="ai-chat">
            <div class="ai-bubble">
              <div v-if="loading && !content" class="loading-container">
                <BrewingTeaLoader />
                <div class="loading-text">稍微等等~~我们正在为您生成专属建议...</div>
              </div>
              <template v-else>
                <div v-if="loading" class="loading-text">生成中...</div>
                <TypewriterText v-if="useTypewriter" class="ai-render" :text="content" :speed="35" :final="streamFinal" :formatter="renderMarkdown" @done="typedDone = true" />
                <div v-else class="ai-render" v-html="formattedContent"></div>
              </template>
            </div>
          </div>
        </div>
        
        <!-- 操作按钮 -->
        <div v-if="!loading || content" class="button-group">
          <button v-if="isSharedView" class="button button-primary" @click="goToHome">
            立即填写
          </button>
          <button class="button button-secondary" @click="showShareOptions = !showShareOptions">
            分享建议
          </button>
          <button v-if="!isSharedView" class="button button-primary" @click="goToComplete">
            完成
          </button>
        </div>
        
        <!-- 分享选项弹窗 -->
        <div v-if="(!loading || content) && showShareOptions" class="share-options">
          <div class="share-options-content">
            <h3>分享到</h3>
            <div class="share-buttons">
              <button class="share-button" @click="shareToWeChat">
                <span class="share-icon">💬</span>
                <span>微信好友</span>
              </button>
              <button class="share-button" @click="shareToWeibo">
                <span class="share-icon">📱</span>
                <span>微博</span>
              </button>
              <button class="share-button" @click="shareToMoments">
                <span class="share-icon">👥</span>
                <span>朋友圈</span>
              </button>
              <button class="share-button" @click="copyContent">
                <span class="share-icon">📋</span>
                <span>复制内容</span>
              </button>
              <button class="share-button" @click="copyLink">
                <span class="share-icon">🔗</span>
                <span>复制链接</span>
              </button>
            </div>
            <button class="close-button" @click="showShareOptions = false">关闭</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { submitSurveyStream, getSurveyHistory, getAuthKey } from '../utils/api'
import BrewingTeaLoader from '../components/BrewingTeaLoader.vue'
import TypewriterText from '../components/TypewriterText.vue'
import { isWechat, configureWechat, setShareConfig } from '../utils/wechatShare'
import { hasCompletedSurvey } from '../utils/cookie'
import html2canvas from 'html2canvas'

const router = useRouter()
const route = useRoute()
const store = useStore()

const loading = ref(true)
const error = ref(false)
const errorMessage = ref('')
const content = ref('')
const surveyData = ref(null)
const showShareOptions = ref(false)
const authKey = ref('')
const contentSource = ref('unknown')
const streamFinal = ref(false)
const typedDone = ref(false)

// 当前页面的分享信息
const shareInfo = {
  title: '我的专属疗愈建议',
  description: '基于绵阳青年疗愈消费行为调查生成的专属建议',
  image: `${window.location.origin}/vite.svg`
}

const shareUrl = computed(() => {
  const key = (authKey.value || '').trim()
  const base = `http://159.75.37.44:5173${window.location.pathname}`
  if (!key) return `${base}#/recommendation`
  return `${base}#/recommendation?authKey=${encodeURIComponent(key)}`
})

const isSharedView = computed(() => {
  const key = typeof route.query.authKey === 'string' ? route.query.authKey.trim() : ''
  return !!key
})

const useTypewriter = computed(() => contentSource.value === 'stream' && !typedDone.value)

const escapeHtml = (value) => {
  return (value ?? '')
    .toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const sanitizeUrl = (value) => {
  const url = (value ?? '').toString().trim()
  if (!url) return ''
  const lower = url.toLowerCase()
  if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('mailto:')) return url
  if (url.startsWith('/') || url.startsWith('#')) return url
  return ''
}

const normalizeCjkSpacing = (value) => {
  const text = (value ?? '').toString()
  return text
    .replace(/([\u3400-\u9FFF\uF900-\uFAFF])\s+([\u3400-\u9FFF\uF900-\uFAFF])/g, '$1$2')
    .replace(/([，。！？；：、])\s+/g, '$1')
}

const renderInlineMarkdown = (value) => {
  const input = (value ?? '').toString()
  const parts = input.split('`')
  let html = ''

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    if (i % 2 === 1) {
      html += `<code>${escapeHtml(part)}</code>`
      continue
    }

    let escaped = escapeHtml(normalizeCjkSpacing(part))

    escaped = escaped.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text, url) => {
      const safe = sanitizeUrl(url)
      if (!safe) return text
      return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${text}</a>`
    })

    escaped = escaped
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__(.+?)__/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/_(.+?)_/g, '<em>$1</em>')
      .replace(/~~(.+?)~~/g, '<del>$1</del>')

    html += escaped
  }

  return html
}

const renderMarkdown = (value) => {
  const raw = (value ?? '').toString().replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  if (!raw.trim()) return ''

  const lines = raw.split('\n')
  let html = ''
  let inUl = false
  let inOl = false
  let inBlockquote = false
  let inCode = false
  let codeLang = ''
  let codeLines = []
  let pendingHeadingLevel = 0

  const closeLists = () => {
    if (inUl) {
      html += '</ul>'
      inUl = false
    }
    if (inOl) {
      html += '</ol>'
      inOl = false
    }
  }

  const closeBlockquote = () => {
    if (inBlockquote) {
      html += '</blockquote>'
      inBlockquote = false
    }
  }

  const closeCode = () => {
    if (inCode) {
      const langClass = codeLang ? ` class="language-${escapeHtml(codeLang)}"` : ''
      html += `<pre><code${langClass}>${escapeHtml(codeLines.join('\n'))}</code></pre>`
      inCode = false
      codeLang = ''
      codeLines = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const normalizedLine = line.replace(/^[\uFEFF\u200B\u200C\u200D\u2060]+/, '')
    const trimmed = normalizedLine.trim()

    const fenceMatch = trimmed.match(/^```(\w+)?\s*$/)
    if (fenceMatch) {
      pendingHeadingLevel = 0
      closeLists()
      closeBlockquote()
      if (inCode) {
        closeCode()
      } else {
        inCode = true
        codeLang = fenceMatch[1] || ''
        codeLines = []
      }
      continue
    }

    if (inCode) {
      codeLines.push(line)
      continue
    }

    if (!trimmed) {
      closeLists()
      closeBlockquote()
      continue
    }

    if (pendingHeadingLevel) {
      if (trimmed.match(/^#{1,6}(\s|$)/) || trimmed.match(/^(-{3,}|_{3,}|\*{3,})\s*(#{1,6})/) || trimmed.match(/^(\*\s*\*\s*\*|-{3,}|_{3,})$/)) {
        pendingHeadingLevel = 0
        i--
        continue
      }
      closeLists()
      closeBlockquote()
      const text = trimmed.replace(/\s+#+\s*$/, '').trim()
      if (text) {
        html += `<h${pendingHeadingLevel}>${renderInlineMarkdown(text)}</h${pendingHeadingLevel}>`
      }
      pendingHeadingLevel = 0
      continue
    }

    const headingOnlyMatch = trimmed.match(/^#{1,6}$/)
    if (headingOnlyMatch) {
      closeLists()
      closeBlockquote()
      pendingHeadingLevel = headingOnlyMatch[0].length
      continue
    }

    const hrHeadingMatch = trimmed.match(/^(-{3,}|_{3,}|\*{3,})\s*(#{1,6})(.*)$/)
    if (hrHeadingMatch) {
      closeLists()
      closeBlockquote()
      html += '<hr />'
      const level = hrHeadingMatch[2].length
      const rest = (hrHeadingMatch[3] || '').trim()
      const headingText = rest.replace(/\s+#+\s*$/, '').trim()
      if (headingText) {
        html += `<h${level}>${renderInlineMarkdown(headingText)}</h${level}>`
      } else {
        pendingHeadingLevel = level
      }
      continue
    }

    const hrMatch = trimmed.match(/^(\*\s*\*\s*\*|-{3,}|_{3,})$/)
    if (hrMatch) {
      closeLists()
      closeBlockquote()
      html += '<hr />'
      continue
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s*(.+?)(\s+#+\s*)?$/)
    if (headingMatch) {
      closeLists()
      closeBlockquote()
      const level = headingMatch[1].length
      const headingText = (headingMatch[2] || '').trim()
      if (headingText) {
        html += `<h${level}>${renderInlineMarkdown(headingText)}</h${level}>`
      }
      continue
    }

    const quoteMatch = trimmed.match(/^>\s?(.*)$/)
    if (quoteMatch) {
      closeLists()
      if (!inBlockquote) {
        html += '<blockquote>'
        inBlockquote = true
      }
      const text = quoteMatch[1] || ''
      html += `<p>${renderInlineMarkdown(text)}</p>`
      continue
    } else {
      closeBlockquote()
    }

    const ulMatch = trimmed.match(/^[-*+]\s+(.*)$/)
    if (ulMatch) {
      if (inOl) {
        html += '</ol>'
        inOl = false
      }
      if (!inUl) {
        html += '<ul>'
        inUl = true
      }
      html += `<li>${renderInlineMarkdown(ulMatch[1])}</li>`
      continue
    }

    const olMatch = trimmed.match(/^(\d+)[\.\、]\s+(.*)$/)
    if (olMatch) {
      if (inUl) {
        html += '</ul>'
        inUl = false
      }
      if (!inOl) {
        html += '<ol>'
        inOl = true
      }
      html += `<li>${renderInlineMarkdown(olMatch[2])}</li>`
      continue
    }

    closeLists()
    html += `<p>${renderInlineMarkdown(trimmed)}</p>`
  }

  closeCode()
  closeLists()
  closeBlockquote()
  return html
}

const formattedContent = computed(() => renderMarkdown(content.value))

// 模拟从后端获取微信配置（实际项目中需要后端接口提供）
const getWechatConfig = async () => {
  // 实际项目中应该调用后端接口获取微信配置
  // 这里仅做模拟
  return {
    appId: 'wx1234567890123456', // 公众号AppID
    timestamp: Math.floor(Date.now() / 1000), // 当前时间戳
    nonceStr: Math.random().toString(36).substring(2, 15), // 随机串
    signature: 'mockSignature1234567890' // 模拟签名
  }
}

// 生成截图
const generateScreenshot = async () => {
  try {
    const contentElement = document.querySelector('.content-section')
    if (!contentElement) {
      throw new Error('找不到要截图的内容元素')
    }
    
    // 为了确保截图完整，我们可以临时创建一个副本，添加一些样式
    const cloneElement = contentElement.cloneNode(true)
    cloneElement.style.width = '800px'
    cloneElement.style.padding = '20px'
    cloneElement.style.backgroundColor = '#fef9c3'
    cloneElement.style.borderRadius = '15px'
    cloneElement.style.border = '3px solid #ffd166'
    
    // 添加标题
    const titleElement = document.createElement('div')
    titleElement.style.fontFamily = 'CuteFont, cursive'
    titleElement.style.color = '#ff6b6b'
    titleElement.style.textShadow = '2px 2px 0px #ffe66d'
    titleElement.style.fontSize = '2rem'
    titleElement.style.textAlign = 'center'
    titleElement.style.marginBottom = '20px'
    titleElement.textContent = '✨ 您的专属疗愈建议 ✨'
    cloneElement.insertBefore(titleElement, cloneElement.firstChild)
    
    // 添加副标题
    const subtitleElement = document.createElement('div')
    subtitleElement.style.textAlign = 'center'
    subtitleElement.style.color = '#4ecdc4'
    subtitleElement.style.fontSize = '1rem'
    subtitleElement.style.marginBottom = '20px'
    subtitleElement.textContent = '基于绵阳青年疗愈消费行为调查生成'
    cloneElement.insertBefore(subtitleElement, cloneElement.children[1])
    
    // 添加到文档中但不可见
    cloneElement.style.position = 'absolute'
    cloneElement.style.left = '-9999px'
    cloneElement.style.top = '-9999px'
    document.body.appendChild(cloneElement)
    
    // 生成截图
    const canvas = await html2canvas(cloneElement, {
      scale: 2, // 提高清晰度
      useCORS: true,
      backgroundColor: '#fef9c3'
    })
    
    // 移除临时元素
    document.body.removeChild(cloneElement)
    
    // 返回截图的data URL
    return canvas.toDataURL('image/png')
  } catch (err) {
    console.error('生成截图失败:', err)
    throw err
  }
}

// 初始化微信分享
const initWechatShare = async () => {
  if (!isWechat()) return

  try {
    const config = await getWechatConfig()
    configureWechat(config)
    setShareConfig({
      title: shareInfo.title,
      desc: shareInfo.description,
      link: shareUrl.value,
      imgUrl: shareInfo.image
    })
  } catch (err) {
    console.error('微信分享初始化失败:', err)
  }
}

// 监听content变化，保存到本地存储
watch(content, (newContent) => {
  if (newContent) {
    const storageKey = getRecommendationStorageKey()
    if (storageKey) {
      localStorage.setItem(storageKey, newContent)
    }
  }
}, { immediate: true })  // 添加immediate选项，确保初始值也会触发

// 检查问卷是否完整
const validateSurveyCompletion = () => {
  const data = store.getters.getFullSurveyData
  let missingFields = []
  
  // 验证A部分（基础认知）
  if (!data.part_a.a1_pressure_level) {
    missingFields.push('A1 您对当前压力程度的认知')
  }
  if (!data.part_a.a4_experience_type) {
    missingFields.push('A4 您是否有过疗愈消费或参与社群疗愈的经历')
  }
  
  // 根据A4答案验证B部分（商业疗愈）
  if ((data.part_a.a4_experience_type === 'commercial_only' || data.part_a.a4_experience_type === 'both')) {
    if (data.part_b.b0_types.length === 0) {
      missingFields.push('B0 您尝试过的商业疗愈类型')
    }
    if (!data.part_b.b1_frequency) {
      missingFields.push('B1 您进行商业疗愈的频率')
    }
    if (!data.part_b.b1_budget) {
      missingFields.push('B1 您平均每次愿意为商业疗愈投入的预算')
    }
    if (data.part_b.b2_channels.length === 0) {
      missingFields.push('B2 您了解商业疗愈的渠道')
    }
    if (data.part_b.b3_decision_factors.length === 0) {
      missingFields.push('B3 影响您选择商业疗愈的因素')
    }
    // 验证评分项
    for (const [key, value] of Object.entries(data.part_b.b4_ratings)) {
      if (value === null) {
        missingFields.push('B4 商业疗愈体验评分')
        break
      }
    }
  }
  
  // 根据A4答案验证C部分（社群疗愈）
  if ((data.part_a.a4_experience_type === 'community_only' || data.part_a.a4_experience_type === 'both')) {
    if (data.part_c.c0_activities.length === 0) {
      missingFields.push('C0 您参与过的社群疗愈活动')
    }
    if (data.part_c.c1_motives.length === 0) {
      missingFields.push('C1 您参与社群疗愈的动机')
    }
    if (!data.part_c.c1_frequency) {
      missingFields.push('C1 您参与社群疗愈的频率')
    }
    // 验证评分项
    for (const [key, value] of Object.entries(data.part_c.c2_ratings)) {
      if (value === null) {
        missingFields.push('C2 社群疗愈体验评分')
        break
      }
    }
  }
  
  // 验证D部分（模式对比）
  for (const [key, value] of Object.entries(data.part_d.d1_cognition)) {
    if (value === null) {
      missingFields.push('D1 对不同疗愈模式的认知')
      break
    }
  }
  if (!data.part_d.d2_preference) {
    missingFields.push('D2 您更倾向的疗愈模式')
  }
  if (data.part_d.d2_reasons.length === 0) {
    missingFields.push('D2 选择倾向模式的原因')
  }
  for (const [key, value] of Object.entries(data.part_d.d3_interests)) {
    if (value === null) {
      missingFields.push('D3 对创新疗愈模式的兴趣')
      break
    }
  }
  
  // 验证F部分（背景信息）
  if (!data.part_f.f1_birth_year) {
    missingFields.push('F1 您的出生年份')
  }
  if (!data.part_f.f1_gender) {
    missingFields.push('F1 您的性别')
  }
  if (!data.part_f.f1_education) {
    missingFields.push('F1 您的最高学历')
  }
  if (!data.part_f.f1_job) {
    missingFields.push('F1 您的职业')
  }
  if (!data.part_f.f1_income) {
    missingFields.push('F1 您的个人月收入')
  }
  if (!data.part_f.f2_duration_in_mianyang) {
    missingFields.push('F2 您在绵阳的时长')
  }
  if (!data.part_f.f2_district) {
    missingFields.push('F2 您主要活动的区/县')
  }
  if (!data.part_f.f2_living_status) {
    missingFields.push('F2 您的居住情况')
  }
  if (!data.part_f.f2_social_app_time) {
    missingFields.push('F2 您日均使用社交APP的时长')
  }
  for (const [key, value] of Object.entries(data.part_f.f3_values)) {
    if (value === null) {
      missingFields.push('F3 您的价值观倾向')
      break
    }
  }
  
  return missingFields
}

// 生成唯一标识符用于本地存储
const getSurveyId = () => {
  // 使用问卷开始时间作为唯一标识符
  const surveyMeta = store.getters.getFullSurveyData.survey_meta
  return `survey_${surveyMeta.start_time.replace(/[^a-zA-Z0-9]/g, '_')}`
}

const getRecommendationStorageKey = () => {
  if (authKey.value) return `survey_${authKey.value}_recommendation`
  try {
    const surveyId = getSurveyId()
    return `${surveyId}_recommendation`
  } catch (err) {
    return null
  }
}

const tryLoadHistory = async () => {
  try {
    const res = await getSurveyHistory(authKey.value)
    if (res && res.code === 200 && typeof res.data === 'string' && res.data.trim()) {
      content.value = res.data
      contentSource.value = 'history'
      loading.value = false
      error.value = false
      errorMessage.value = ''
      return true
    }
    return false
  } catch (err) {
    return false
  }
}

const loadInitialContent = async () => {
  const routeAuthKey = typeof route.query.authKey === 'string' ? route.query.authKey.trim() : ''
  authKey.value = routeAuthKey || getAuthKey()
  initWechatShare()

  const storageKey = getRecommendationStorageKey()
  const savedContent = storageKey ? localStorage.getItem(storageKey) : null
  if (savedContent) {
    content.value = savedContent
    contentSource.value = 'cache'
    loading.value = false
    return
  }

  if (isSharedView.value) {
    const loaded = await tryLoadHistory()
    if (loaded) return
    router.replace({ path: '/', query: { forceFill: '1' } })
    return
  }

  if (await tryLoadHistory()) return

  surveyData.value = store.getters.getFullSurveyData

  const missingFields = validateSurveyCompletion()
  if (missingFields.length > 0) {
    loading.value = false
    error.value = true
    if (isSharedView.value) {
      errorMessage.value = '该链接暂无可展示的建议，你可以立即填写生成自己的'
      return
    }
    if (hasCompletedSurvey()) {
      errorMessage.value = '未能加载历史建议，请稍后重试'
      return
    }
    router.push('/')
    return
  }

  sendStreamRequest()
}

// 初始化页面
onMounted(async () => {
  try {
    await loadInitialContent()
  } catch (err) {
    console.error('页面初始化错误:', err)
    if (isSharedView.value) {
      router.replace({ path: '/', query: { forceFill: '1' } })
      return
    }
    loading.value = false
    error.value = true
    router.push('/')
  }
})

// 发送流式请求
const sendStreamRequest = () => {
  loading.value = true
  error.value = false
  content.value = ''
  contentSource.value = 'stream'
  streamFinal.value = false
  typedDone.value = false
  
  try {
    // 确保surveyData存在且有效
    if (!surveyData.value) {
      throw new Error('问卷数据无效')
    }
    
    console.log('开始发送流式请求')
    
    submitSurveyStream(
      surveyData.value,
      // 处理新块 - 数据一到达就立即处理
      (chunk, accumulated) => {
        console.log('收到数据块:', chunk.length, '字符，累计:', accumulated.length)
        
        // 立即更新content.value，TypewriterText组件会自动处理打字机效果
        content.value = accumulated
      },
      // 完成回调
      (finalResult) => {
        loading.value = false
        content.value = finalResult
        streamFinal.value = true
        console.log('流式请求完成:', finalResult.length)
      },
      // 错误回调
      (err) => {
        loading.value = false
        error.value = true
        errorMessage.value = `生成失败：${err.message || '网络异常，请稍后重试'}`
        console.error('流式请求错误:', err)
      },
      authKey.value
    )
  } catch (err) {
    loading.value = false
    error.value = true
    errorMessage.value = `生成失败：${err.message || '网络异常，请稍后重试'}`
    console.error('请求发送失败:', err)
  }
}

// 重试生成
const retry = () => {
  const storageKey = getRecommendationStorageKey()
  if (storageKey) {
    localStorage.removeItem(storageKey)
  }

  if (hasCompletedSurvey() && (!surveyData.value || validateSurveyCompletion().length > 0)) {
    loading.value = true
    error.value = false
    content.value = ''
    contentSource.value = 'history'
    tryLoadHistory().then((loaded) => {
      if (!loaded) {
        loading.value = false
        error.value = true
        errorMessage.value = '暂无历史建议，请重新填写问卷'
      }
    })
    return
  }

  sendStreamRequest()
}

const goToHome = () => {
  router.push({ path: '/', query: { forceFill: '1' } })
}

// 分享到微信好友
const shareToWeChat = () => {
  if (navigator.userAgent.toLowerCase().includes('micromessenger')) {
    alert('请点击右上角的「...」，选择「发送给朋友」进行分享')
  } else {
    copyLink()
    alert('链接已复制到剪贴板，请在微信中粘贴分享给好友')
  }
  showShareOptions.value = false
}

// 分享到微博
const shareToWeibo = () => {
  const shareText = `${shareInfo.title}\n${content.value.substring(0, 100)}...`
  const weiboUrl = `https://service.weibo.com/share/share.php?` +
    `title=${encodeURIComponent(shareText)}&` +
    `url=${encodeURIComponent(shareUrl.value)}&` +
    `pic=${encodeURIComponent(shareInfo.image)}`
  
  window.open(weiboUrl, '_blank', 'width=600,height=500')
  showShareOptions.value = false
}

// 分享到朋友圈
const shareToMoments = async () => {
  try {
    if (navigator.userAgent.toLowerCase().includes('micromessenger')) {
      // 生成截图
      const screenshotDataUrl = await generateScreenshot()
      
      // 更新微信分享配置，使用截图作为分享图片
      if (typeof wx !== 'undefined') {
        wx.updateTimelineShareData({
          title: shareInfo.title,
          link: shareUrl.value,
          imgUrl: screenshotDataUrl,
          success: () => {
            console.log('分享到朋友圈配置成功')
          }
        })
      }
      
      alert('请点击右上角的「...」，选择「分享到朋友圈」进行分享\n(已自动为您生成建议截图)')
    } else {
      copyLink()
      alert('链接已复制到剪贴板，请在微信中粘贴分享到朋友圈')
    }
  } catch (err) {
    console.error('分享到朋友圈失败:', err)
    alert('分享准备失败，请重试')
  }
  showShareOptions.value = false
}

// 复制建议内容
const copyContent = async () => {
  try {
    await navigator.clipboard.writeText(content.value)
    alert('建议已复制到剪贴板，可以分享给朋友了！')
  } catch (err) {
    // 兼容性处理
    const textarea = document.createElement('textarea')
    textarea.value = content.value
    textarea.style.position = 'fixed'
    textarea.style.left = '-999999px'
    textarea.style.top = '-999999px'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    
    try {
      document.execCommand('copy')
      alert('建议已复制到剪贴板，可以分享给朋友了！')
    } catch (err) {
      alert('复制失败，请手动复制内容')
    }
    
    document.body.removeChild(textarea)
  }
  showShareOptions.value = false
}

// 复制链接到剪贴板
const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    alert('链接已成功复制到剪贴板！')
  } catch (err) {
    // 兼容性处理
    const textArea = document.createElement('textarea')
    textArea.value = shareUrl.value
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    textArea.style.top = '-999999px'
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    
    try {
      document.execCommand('copy')
      alert('链接已成功复制到剪贴板！')
    } catch (err) {
      alert('复制失败，请手动复制链接：' + shareUrl.value)
    }
    
    document.body.removeChild(textArea)
  }
  showShareOptions.value = false
}

// 前往完成页
const goToComplete = () => {
  router.push('/complete')
}
</script>

<style scoped>
/* 设置可爱字体 */
@font-face {
  font-family: 'CuteFont';
  src: local('Comic Sans MS'), local('Arial Rounded MT Bold'), local('Helvetica Rounded'), local('sans-serif');
}

.recommendation-header {
  text-align: center;
  margin-bottom: 30px;
}

.recommendation-header h1 {
  font-family: 'CuteFont', cursive;
  color: #ff6b6b;
  text-shadow: 2px 2px 0px #ffe66d;
  font-size: 2.5rem;
}

.recommendation-content {
  font-family: 'CuteFont', cursive;
  font-size: 1.1rem;
  line-height: 1.8;
  color: #4ecdc4;
}

.content-section {
  background-color: #fef9c3;
  padding: 20px;
  border-radius: 15px;
  border: 3px solid #ffd166;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.ai-chat {
  display: flex;
  align-items: flex-start;
}

.ai-bubble {
  flex: 1 1 auto;
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  color: #111;
  font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'Apple Color Emoji', 'Segoe UI Emoji';
  font-size: 15px;
  line-height: 1.75;
}

.ai-render :deep(p) {
  margin: 0 0 10px;
}

.ai-render :deep(hr) {
  border: none;
  border-top: 1px solid rgba(255, 209, 102, 0.9);
  margin: 14px 0;
}

.ai-render :deep(p:last-child) {
  margin-bottom: 0;
}

.ai-render :deep(ul),
.ai-render :deep(ol) {
  margin: 8px 0 12px;
  padding-left: 20px;
}

.ai-render :deep(li) {
  margin: 6px 0;
}

.ai-render :deep(strong) {
  font-weight: 700;
}

.ai-render :deep(code) {
  background: rgba(27, 31, 35, 0.06);
  border: 1px solid rgba(27, 31, 35, 0.08);
  border-radius: 6px;
  padding: 2px 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
  font-size: 0.95em;
}

.ai-render :deep(pre) {
  margin: 10px 0 14px;
  padding: 12px 14px;
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 209, 102, 0.9);
  border-radius: 12px;
  overflow: auto;
}

.ai-render :deep(pre code) {
  background: transparent;
  border: none;
  padding: 0;
  font-size: 0.92em;
  display: block;
  white-space: pre;
}

.ai-render :deep(blockquote) {
  margin: 10px 0 14px;
  padding: 10px 12px;
  border-left: 4px solid rgba(255, 209, 102, 1);
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
}

.ai-render :deep(blockquote p) {
  margin: 0 0 8px;
}

.ai-render :deep(blockquote p:last-child) {
  margin-bottom: 0;
}

.ai-render :deep(a) {
  color: #2563eb;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.ai-render :deep(h1),
.ai-render :deep(h2),
.ai-render :deep(h3),
.ai-render :deep(h4),
.ai-render :deep(h5),
.ai-render :deep(h6) {
  margin: 14px 0 10px;
  font-weight: 800;
  color: #111;
}

.ai-render :deep(h1) { font-size: 1.35rem; }
.ai-render :deep(h2) { font-size: 1.22rem; }
.ai-render :deep(h3) { font-size: 1.12rem; }
.ai-render :deep(h4) { font-size: 1.05rem; }
.ai-render :deep(h5) { font-size: 1rem; }
.ai-render :deep(h6) { font-size: 0.95rem; }

.ai-render :deep(em) {
  font-style: italic;
}

.ai-render :deep(del) {
  text-decoration: line-through;
  opacity: 0.85;
}

.ai-heading {
  margin: 12px 0 6px;
  font-weight: 700;
  color: #111;
}

.ai-spacer {
  height: 10px;
}

.section-title {
  color: #ff8fab;
  font-family: 'CuteFont', cursive;
  font-size: 1.5rem;
  margin-top: 20px;
  margin-bottom: 15px;
  border-bottom: 2px dashed #ffafcc;
  padding-bottom: 5px;
}

.list-item {
  color: #7209b7;
  margin-left: 20px;
  margin-bottom: 10px;
  position: relative;
}

.emphasis {
  color: #f72585;
  font-weight: bold;
  font-size: 1.2rem;
}

.loading-container {
  text-align: center;
  padding: 40px 0;
}

.loading-text {
  font-family: 'CuteFont', cursive;
  color: #ff6b6b;
  font-size: 1.2rem;
  margin-top: 15px;
}

.loading-animation {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.loading-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: var(--primary-color);
  margin: 0 6px;
  animation: loading-bounce 1.4s infinite ease-in-out;
}

.loading-dot:nth-child(2) {
  animation-delay: -0.32s;
}

.loading-dot:nth-child(3) {
  animation-delay: -0.16s;
}

@keyframes loading-bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

.error-alert {
  background-color: #fff3cd;
  border: 1px solid #ffeeba;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 20px;
}

.error-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.error-text {
  color: #856404;
  font-size: 14px;
}

.error-container {
  text-align: center;
  padding: 40px 0;
}

.error-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.error-text {
  font-family: 'CuteFont', cursive;
  color: #ef476f;
  font-size: 1.2rem;
  margin-bottom: 30px;
  line-height: 1.6;
}

.button-group {
  margin-top: 30px;
  display: flex;
  gap: 12px;
  justify-content: center;
}

.button-group .button {
  font-family: 'CuteFont', cursive;
  font-size: 1.1rem;
  padding: 12px 24px;
  border-radius: 25px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.button-primary {
  background-color: #4ecdc4;
  color: white;
  box-shadow: 3px 3px 0px #219ebc;
}

.button-primary:hover {
  transform: translateY(-2px);
  box-shadow: 5px 5px 0px #219ebc;
}

.button-secondary {
  background-color: #ffd166;
  color: #073b4c;
  box-shadow: 3px 3px 0px #f72585;
}

.button-secondary:hover {
  transform: translateY(-2px);
  box-shadow: 5px 5px 0px #f72585;
}

@media (max-width: 768px) {
  .recommendation-content {
    padding: 15px;
  }
  
  .recommendation-header h1 {
    font-size: 2rem;
  }
  
  .button-group {
    flex-direction: column;
  }
}

/* 分享选项弹窗样式 */
.share-options {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.share-options-content {
  background-color: white;
  border-radius: 15px;
  padding: 25px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.share-options-content h3 {
  text-align: center;
  margin-bottom: 20px;
  color: #28354e;
  font-family: 'CuteFont', cursive;
  font-size: 1.5rem;
}

.share-buttons {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.share-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 15px;
  border: none;
  border-radius: 10px;
  background-color: #f8f9fa;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'CuteFont', cursive;
  font-size: 1.1rem;
}

.share-button:hover {
  background-color: #e9ecef;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.share-icon {
  font-size: 24px;
  margin-bottom: 5px;
}

.close-button {
  display: block;
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 8px;
  background-color: #6c757d;
  color: white;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background-color 0.3s ease;
  font-family: 'CuteFont', cursive;
}

.close-button:hover {
  background-color: #5a6268;
}
</style>
