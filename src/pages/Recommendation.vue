<template>
  <div class="container zootopia-bg">
    <div class="card zootopia-card">
      <div class="recommendation-header">
        <h1>✨ 您的专属疗愈建议 ✨</h1>
        <div class="subtitle">基于您的回答，为您量身定制</div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <BrewingTeaLoader />
        <div class="loading-text">稍微等等~~我们正在为您生成专属建议...</div>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container">
        <div class="error-icon">⚠️</div>
        <div class="error-text">{{ errorMessage }}</div>
        <button class="button button-primary" @click="retry">
          重新生成
        </button>
      </div>
      
      <!-- 建议内容 -->
      <div v-else class="recommendation-content">
        <div class="content-section" v-html="formattedContent"></div>
        
        <!-- 操作按钮 -->
        <div class="button-group">
          <button class="button button-secondary" @click="showShareOptions = !showShareOptions">
            分享建议
          </button>
          <button class="button button-primary" @click="goToComplete">
            完成
          </button>
        </div>
        
        <!-- 分享选项弹窗 -->
        <div v-if="showShareOptions" class="share-options">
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
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { submitSurveyStream } from '../utils/api'
import BrewingTeaLoader from '../components/BrewingTeaLoader.vue'
import { isWechat, configureWechat, setShareConfig } from '../utils/wechatShare'

const router = useRouter()
const route = useRoute()
const store = useStore()

const loading = ref(true)
const error = ref(false)
const errorMessage = ref('')
const content = ref('')
const displayedContent = ref('')
const typingSpeed = ref(30) // 打字速度，单位ms，调整为更舒适的阅读速度
const surveyData = ref(null)

// 格式化内容为HTML（保留换行和添加样式）
const formattedContent = computed(() => {
  if (!displayedContent.value) return ''
  
  // 复制原始内容
  let html = displayedContent.value
  
  // 替换换行符为<br>
  html = html.replace(/\n/g, '<br>')
  
  // 处理特殊标记
  html = html.replace(/\*\*([^\*]+)\*\*/g, '<strong class="emphasis">$1</strong>')
  
  // 处理标题
  html = html.replace(/^# (.+)$/gm, '<h3 class="section-title">$1</h3>')
  
  // 处理列表项
  html = html.replace(/^- (.+)$/gm, '<div class="list-item">• $1</div>')
  
  // 处理特殊符号
  html = html.replace(/￮/g, '') // 移除特殊分隔符
  
  return html
})

// 打字机效果控制
const typeInterval = ref(null)
const currentIndex = ref(0)
const showShareOptions = ref(false)

// 当前页面的分享信息
const shareInfo = {
  title: '我的专属疗愈建议',
  description: '基于绵阳青年疗愈消费行为调查生成的专属建议',
  url: window.location.origin,
  image: `${window.location.origin}/vite.svg`
}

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

// 初始化微信分享
const initWechatShare = async () => {
  if (!isWechat()) return

  try {
    const config = await getWechatConfig()
    configureWechat(config)
    setShareConfig({
      title: shareInfo.title,
      desc: shareInfo.description,
      link: shareInfo.url,
      imgUrl: shareInfo.image
    })
  } catch (err) {
    console.error('微信分享初始化失败:', err)
  }
}

// 页面加载完成后初始化微信分享
onMounted(() => {
  initWechatShare()
})

// 优化的打字机效果，适合流式数据
const typeContent = () => {
  // 清除之前的定时器
  if (typeInterval.value) {
    clearInterval(typeInterval.value)
  }
  
  // 如果当前已经显示了所有内容，直接更新
  if (displayedContent.value.length >= content.value.length) {
    displayedContent.value = content.value
    return
  }
  
  // 设置当前索引为已显示内容的长度
  currentIndex.value = displayedContent.value.length
  
  // 开始打字
  typeInterval.value = setInterval(() => {
    if (currentIndex.value < content.value.length) {
      displayedContent.value += content.value.charAt(currentIndex.value)
      currentIndex.value++
    } else {
      clearInterval(typeInterval.value)
      typeInterval.value = null
    }
  }, typingSpeed.value)
}

// 监听content变化，触发打字机效果
watch(content, (newContent) => {
  if (newContent) {
    typeContent()
  }
})

// 初始化页面
onMounted(() => {
  try {
    // 获取问卷数据
    surveyData.value = store.getters.getFullSurveyData
    
    // 发送流式请求
    sendStreamRequest()
  } catch (err) {
    console.error('页面初始化错误:', err)
    loading.value = false
    error.value = true
    errorMessage.value = '页面初始化失败，请刷新重试'
  }
})

// 发送流式请求
const sendStreamRequest = () => {
  loading.value = true
  error.value = false
  content.value = ''
  
  try {
    // 确保surveyData存在且有效
    if (!surveyData.value) {
      throw new Error('问卷数据无效')
    }
    
    submitSurveyStream(
      surveyData.value,
      // 处理新块
      (chunk, accumulated) => {
        content.value = accumulated
      },
      // 完成回调
      (finalResult) => {
        loading.value = false
        console.log('流式请求完成:', finalResult)
      },
      // 错误回调
      (err) => {
        loading.value = false
        error.value = true
        errorMessage.value = `生成失败：${err.message || '网络异常，请稍后重试'}`
        console.error('流式请求错误:', err)
      }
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
  sendStreamRequest()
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
    `url=${encodeURIComponent(shareInfo.url)}&` +
    `pic=${encodeURIComponent(shareInfo.image)}`
  
  window.open(weiboUrl, '_blank', 'width=600,height=500')
  showShareOptions.value = false
}

// 分享到朋友圈
const shareToMoments = () => {
  if (navigator.userAgent.toLowerCase().includes('micromessenger')) {
    alert('请点击右上角的「...」，选择「分享到朋友圈」进行分享')
  } else {
    copyLink()
    alert('链接已复制到剪贴板，请在微信中粘贴分享到朋友圈')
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
    await navigator.clipboard.writeText(shareInfo.url)
    alert('链接已成功复制到剪贴板！')
  } catch (err) {
    // 兼容性处理
    const textArea = document.createElement('textarea')
    textArea.value = shareInfo.url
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
      alert('复制失败，请手动复制链接：' + shareInfo.url)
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