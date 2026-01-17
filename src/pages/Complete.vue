<template>
  <div class="container zootopia-bg">
    <div class="card zootopia-card">
      <div class="complete-header">
        <div class="complete-icon">🎉</div>
        <h1>问卷提交成功！</h1>
      </div>
      
      <div class="complete-content">
        <p class="thank-you">非常感谢您参与此次《绵阳青年疗愈消费行为双轨研究》调查！</p>
        
        <div class="info-section">
          <h3>您的参与对我们意义重大</h3>
          <p>您的回答将帮助我们深入了解当代青年的压力状况、疗愈认知及消费行为，为绵阳本地的疗愈服务提供更精准的改进方向。</p>
        </div>
        
        <div class="reward-section">
          <h3>专属福利</h3>
          <p>作为参与回报，您将获得：</p>
          <ul>
            <li>个性化疗愈角色匹配报告</li>
            <li>绵阳本地优质疗愈机构优惠券</li>
            <li>优先参与我们后续的疗愈体验活动</li>
          </ul>
        </div>
        
        <div class="contact-section">
          <h3>联系我们</h3>
          <p>如果您对自己的角色分析感兴趣或者想提供更多心理疗愈建议，欢迎通过以下方式联系我们：</p>
          <p><strong>邮箱：</strong>2659714057@qq.com</p>
          <p><strong>微信：</strong>C01100122121AAA</p>
        </div>
        
        <div class="share-section">
          <h3>分享给朋友</h3>
          <p>如果您觉得这次调查有意义，欢迎分享给身边的朋友，让更多人参与我们的研究！</p>
          <div class="share-buttons">
            <button class="button button-secondary" @click="shareToWeChat">分享到微信</button>
            <button class="button button-secondary" @click="shareToWeibo">分享到微博</button>
            <button class="button button-secondary" @click="shareToMoments">分享到朋友圈</button>
            <button class="button button-secondary" @click="copyLink">复制链接</button>
          </div>
        </div>
      </div>
      
      <div class="button-group">
        <button class="button button-primary" @click="restartSurvey">
          重新填写问卷
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'
import { useStore } from 'vuex'
import { isWechat, configureWechat, setShareConfig } from '../utils/wechatShare'
import { deleteCookie } from '../utils/cookie'

const router = useRouter()
const store = useStore()

// 当前页面的分享信息
const shareInfo = {
  title: '绵阳青年疗愈消费行为调查',
  description: '参与调查，获取专属疗愈人格分析！',
  link: 'http://159.75.37.44:5173',
  imgUrl: `${window.location.origin}/vite.svg` // 使用Vite默认图标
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
      link: shareInfo.link,
      imgUrl: shareInfo.imgUrl
    })
  } catch (err) {
    console.error('微信分享初始化失败:', err)
  }
}

// 页面加载完成后初始化微信分享
onMounted(() => {
  initWechatShare()
})

// 分享到微信好友
const shareToWeChat = () => {
  if (isWechat()) {
    alert('请点击右上角的「...」，选择「发送给朋友」进行分享')
  } else {
    copyLink()
    alert('链接已复制到剪贴板，请在微信中粘贴分享给好友')
  }
}

// 分享到微博
const shareToWeibo = () => {
  const weiboUrl = `https://service.weibo.com/share/share.php?` +
    `title=${encodeURIComponent(shareInfo.title)}&` +
    `url=${encodeURIComponent(shareInfo.link)}&` +
    `pic=${encodeURIComponent(shareInfo.imgUrl)}&` +
    `appkey=&` +
    `ralateUid=&` +
    `language=zh_cn`
  
  window.open(weiboUrl, '_blank', 'width=600,height=500')
}

// 分享到朋友圈
const shareToMoments = () => {
  if (isWechat()) {
    alert('请点击右上角的「...」，选择「分享到朋友圈」分享我们呀')
  } else {
    copyLink()
    alert('链接已复制到剪贴板啦~~~')
  }
}

// 复制链接到剪贴板
const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(shareInfo.link)
    alert('链接已成功复制到剪贴板！')
  } catch (err) {
    // 兼容性处理
    const textArea = document.createElement('textarea')
    textArea.value = shareInfo.link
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
      alert('复制失败，请手动复制链接：' + shareInfo.link)
    }
    
    document.body.removeChild(textArea)
  }
}

// 重新填写问卷
const restartSurvey = () => {
  // 重置问卷数据
  store.commit('resetSurveyData')
  
  // 删除已完成问卷的Cookie
  deleteCookie('survey_completed')
  
  // 跳转到首页
  router.push('/')
}
</script>

<style scoped>
.complete-header {
  text-align: center;
  margin-bottom: 30px;
}

.complete-icon {
  font-size: 80px;
  margin-bottom: 16px;
}

.complete-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 30px;
}

.thank-you {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: var(--dark-text);
  margin-bottom: 20px;
}

.info-section,
.reward-section,
.contact-section,
.share-section {
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
}

.info-section h3,
.reward-section h3,
.contact-section h3,
.share-section h3 {
  color: var(--secondary-color);
  margin-bottom: 12px;
}

.reward-section ul {
  list-style-type: disc;
  padding-left: 20px;
}

.reward-section li {
  margin-bottom: 8px;
  color: var(--dark-text);
}

.contact-section p {
  margin: 8px 0;
}

.share-buttons {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.share-buttons .button {
  flex: 1;
  min-width: 120px;
}

.button-group {
  justify-content: center;
}
</style>
