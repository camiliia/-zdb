<template>
  <div class="container zootopia-bg">
    <div class="card zootopia-card">
      <div class="home-header">
        <h1>绵阳青年疗愈消费行为调查</h1>
        <div class="subtitle">探索您的疗愈需求，发现专属的动物城角色与疗愈推荐</div>
      </div>
      
      <!-- 测试加载动画 -->
      <div class="test-loader">
        <BrewingTeaLoader />
      </div>
      
      <div class="home-content">
        <div class="intro">
          <p>亲爱的参与者：</p>
          <p>您好！我们是绵阳青年疗愈消费行为研究团队。为了深入了解当代青年的压力状况、疗愈认知及消费行为，我们开展了此次调查。完成这份有趣的调查，您将获得：</p>
        </div>
        
        <!-- 新增的福利展示区 -->
        <div class="benefits">
          <div class="benefit-item">
            <div class="benefit-icon">
              <!-- 可爱兔子简笔画 -->
              <svg width="32" height="32" viewBox="0 0 32 32">
                <!-- 头部 -->
                <circle cx="16" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/>
                <!-- 身体 -->
                <ellipse cx="16" cy="24" rx="10" ry="6" fill="none" stroke="currentColor" stroke-width="2"/>
                <!-- 耳朵 -->
                <path d="M12 4L10 1L13 3L12 4Z" fill="currentColor"/>
                <path d="M20 4L22 1L19 3L20 4Z" fill="currentColor"/>
                <!-- 眼睛 -->
                <circle cx="14" cy="11" r="2" fill="currentColor"/>
                <circle cx="18" cy="11" r="2" fill="currentColor"/>
                <!-- 高光 -->
                <circle cx="13.5" cy="10.5" r="0.5" fill="white" stroke="white"/>
                <circle cx="17.5" cy="10.5" r="0.5" fill="white" stroke="white"/>
                <!-- 腮红 -->
                <circle cx="12" cy="14" r="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/>
                <circle cx="20" cy="14" r="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/>
                <!-- 嘴巴 -->
                <path d="M15 15C15 16 17 16 17 15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="benefit-content">
              <h4>专属动物城角色匹配</h4>
              <p>根据您的性格和压力状况，匹配最适合您的动物城角色</p>
            </div>
          </div>
          <div class="benefit-item">
            <div class="benefit-icon">
              <!-- 可爱书籍简笔画 -->
              <svg width="32" height="32" viewBox="0 0 32 32">
                <!-- 书脊 -->
                <rect x="8" y="6" width="2" height="20" rx="1" fill="currentColor"/>
                <!-- 书页 -->
                <path d="M10 6L24 8L24 26L10 28Z" fill="none" stroke="currentColor" stroke-width="2"/>
                <!-- 可爱表情 -->
                <circle cx="16" cy="14" r="1" fill="currentColor"/>
                <circle cx="20" cy="14" r="1" fill="currentColor"/>
                <path d="M17 18C17 19 19 19 19 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <!-- 装饰元素 -->
                <path d="M13 10C13 10 14 11 16 11C18 11 19 10 19 10" fill="none" stroke="currentColor" stroke-width="1.5"/>
                <path d="M13 20C13 20 14 21 16 21C18 21 19 20 19 20" fill="none" stroke="currentColor" stroke-width="1.5"/>
              </svg>
            </div>
            <div class="benefit-content">
              <h4>个性化疗愈书籍推荐</h4>
              <p>为您推荐适合当前状态的疗愈书籍，助您缓解压力</p>
            </div>
          </div>
          <div class="benefit-item">
            <div class="benefit-icon">
              <!-- 可爱电影简笔画 -->
              <svg width="32" height="32" viewBox="0 0 32 32">
                <!-- 电影屏幕 -->
                <rect x="8" y="8" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
                <!-- 可爱表情 -->
                <circle cx="13" cy="13" r="1" fill="currentColor"/>
                <circle cx="19" cy="13" r="1" fill="currentColor"/>
                <path d="M14 17C14 18 18 18 18 17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <!-- 投影灯 -->
                <path d="M12 6L16 8L20 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <!-- 底座 -->
                <path d="M12 20L20 20L20 22L12 22Z" fill="none" stroke="currentColor" stroke-width="2"/>
                <!-- 装饰元素 -->
                <circle cx="14" cy="24" r="1" fill="currentColor"/>
                <circle cx="18" cy="24" r="1" fill="currentColor"/>
              </svg>
            </div>
            <div class="benefit-content">
              <h4>精选疗愈电影推荐</h4>
              <p>基于您的偏好，推荐温暖治愈的电影作品</p>
            </div>
          </div>
        </div>
        
        <div class="info">
          <h3>调查说明</h3>
          <ul>
            <li>本次调查采用匿名形式，数据仅用于学术研究</li>
            <li>预计耗时约7-10分钟，请在安静环境下填写</li>
            <li>所有问题无对错之分，请根据您的真实情况回答</li>
          </ul>
        </div>
        
        <div class="consent">
          <div class="option-item checkbox" @click="toggleAgree">
            <div class="checkbox-button" :class="{ 'selected': agreed }"></div>
            <span>我已阅读并同意参与此次调查</span>
          </div>
        </div>
      </div>
      
      <div class="button-group">
        <button 
          class="button button-primary" 
          :disabled="!agreed"
          @click="startSurvey"
        >
          开始探索我的专属疗愈方案
        </button>
        <!-- 趴趴组件 -->
        <div class="papa-component">
          <div class="papa-hat" :class="{ 'agreed': agreed, 'sleeping': !agreed }">
            <div class="papa-eyes"></div>
            <div class="papa-mouth" :class="{ 'smile': agreed }"></div>
            <!-- 睡觉标志 -->
            <div v-if="!agreed" class="zzz">
              <span>z</span>
              <span>z</span>
              <span>z</span>
            </div>
          </div>
          <div class="papa-hands"></div>
          <!-- 呼吸泡泡 -->
          <div v-if="!agreed" class="bubble-container">
            <div class="bubble"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import BrewingTeaLoader from '../components/BrewingTeaLoader.vue'

const router = useRouter()
const store = useStore()
const agreed = ref(false)

// 切换同意状态
const toggleAgree = () => {
  agreed.value = !agreed.value
}

// 开始问卷
const startSurvey = () => {
  if (!agreed.value) return
  
  // 重置问卷数据
  store.commit('resetSurveyData')
  
  // 设置开始时间
  store.commit('updateSurveyMeta', {
    start_time: new Date().toISOString()
  })
  
  // 跳转到第一个问题
  router.push('/question/a1')
}
</script>

<style scoped>
.home-header {
  text-align: center;
  margin-bottom: 30px;
}

.subtitle {
  font-size: 16px;
  color: var(--light-text);
  text-align: center;
  margin-bottom: 20px;
}

.home-content {
  margin-bottom: 30px;
}

.intro {
  margin-bottom: 24px;
  line-height: 1.8;
}

/* 福利展示区样式 */
.benefits {
  margin-bottom: 30px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.benefit-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 16px;
  padding: 12px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.benefit-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
}

.benefit-item:last-child {
  margin-bottom: 0;
}

.benefit-icon {
  font-size: 32px;
  margin-right: 16px;
  flex-shrink: 0;
  animation: bounce 2s infinite;
}

.benefit-content h4 {
  margin: 0 0 6px 0;
  color: var(--primary-color);
  font-size: 18px;
}

.benefit-content p {
  margin: 0;
  color: var(--light-text);
  font-size: 14px;
  line-height: 1.6;
}

/* 福利图标弹跳动画 */
@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

.info {
  margin-bottom: 24px;
}

.info ul {
  list-style-type: disc;
  padding-left: 24px;
  margin-bottom: 0;
}

.info li {
  margin-bottom: 8px;
  color: var(--light-text);
}

.consent {
  margin-bottom: 30px;
}

.test-loader {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px 0;
}

.button-group {
  justify-content: center;
  position: relative;
}

/* 趴趴组件样式 - 迷你果冻风格 */
.papa-component {
  position: absolute;
  top: -35px; /* 调整位置，只趴在按钮上，不覆盖文字 */
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  pointer-events: none;
}

.papa-hat {
  width: 35px; /* 保持当前大小 */
  height: 30px;
  background-color: #ffd166;
  border-radius: 15px 15px 10px 10px; /* 圆润的果冻造型 */
  position: relative;
  box-shadow: 0 2px 8px rgba(255, 209, 102, 0.4); /* 柔和的发光效果 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transition: all 0.3s ease; /* 平滑的过渡效果 */
  /* 果冻般的质感 */
  border: 0.5px solid rgba(255, 255, 255, 0.5);
}

/* 睡觉状态 */
.papa-hat.sleeping {
  background-color: #ffca58;
  animation: breathe 2s ease-in-out infinite; /* 呼吸动画 */
}

/* 勾选同意后的醒来变化 */
.papa-hat.agreed {
  background-color: #ffe082;
  box-shadow: 0 3px 10px rgba(255, 224, 130, 0.5);
  transform: scale(1.1); /* 轻微放大，更有活力 */
}

/* 帽子两侧的带子 - 迷你尺寸 */
.papa-hat::before,
.papa-hat::after {
  content: '';
  position: absolute;
  top: 5px;
  width: 8px;
  height: 12px;
  border: 1px solid #ffd166;
  border-bottom: none;
  border-radius: 8px 8px 0 0; /* 圆润的带子 */
  background-color: rgba(255, 255, 255, 0.3); /* 半透明效果，增加层次感 */
}

.papa-hat::before {
  left: -3px;
  transform: rotate(-20deg);
}

.papa-hat::after {
  right: -3px;
  transform: rotate(20deg);
}

/* 睡觉状态下的带子颜色 */
.papa-hat.sleeping::before,
.papa-hat.sleeping::after {
  border-color: #ffca58;
}

/* 勾选同意后带子颜色变化 */
.papa-hat.agreed::before,
.papa-hat.agreed::after {
  border-color: #ffe082;
}

/* 眼睛 - 迷你尺寸 */
.papa-eyes {
  display: flex;
  gap: 6px;
  margin-bottom: 4px;
}

.papa-eyes::before,
.papa-eyes::after {
  content: '';
  width: 4px;
  height: 4px;
  background-color: #333;
  border-radius: 50%;
  position: relative;
  transition: all 0.3s ease;
}

/* 睡觉状态下的眼睛 */
.papa-hat.sleeping .papa-eyes::before,
.papa-hat.sleeping .papa-eyes::after {
  height: 1px;
  border-radius: 5px;
  background-color: rgba(51, 51, 51, 0.7);
}

/* 眼睛的高光 - 醒来时显示 */
.papa-hat.agreed .papa-eyes::before::after,
.papa-hat.agreed .papa-eyes::after::after {
  content: '';
  position: absolute;
  top: 1px;
  left: 1px;
  width: 1.5px;
  height: 1.5px;
  background-color: white;
  border-radius: 50%;
}

/* 嘴巴 - 初始状态（睡觉） */
.papa-mouth {
  width: 7px;
  height: 2px;
  background-color: rgba(51, 51, 51, 0.7);
  border-radius: 1px;
  margin-top: 2px;
  transition: all 0.3s ease;
}

/* 勾选同意后的微笑 */
.papa-mouth.smile {
  width: 9px;
  height: 3px;
  background-color: #ef5350;
  border-radius: 0 0 9px 9px;
}

/* zzz睡觉标志 */
.zzz {
  position: absolute;
  top: -25px;
  left: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: float 2s ease-in-out infinite;
}

.zzz span {
  font-size: 8px;
  font-weight: bold;
  color: rgba(51, 51, 51, 0.7);
  opacity: 0.8;
  animation: fade 2s ease-in-out infinite;
}

.zzz span:nth-child(1) {
  transform: translate(5px, 0);
  animation-delay: 0s;
}

.zzz span:nth-child(2) {
  transform: translate(-3px, 0);
  animation-delay: 0.3s;
}

.zzz span:nth-child(3) {
  transform: translate(2px, 0);
  animation-delay: 0.6s;
}

/* 呼吸泡泡容器 */
.bubble-container {
  position: absolute;
  top: -45px;
  left: 10px;
}

/* 呼吸泡泡 */
.bubble {
  width: 12px;
  height: 12px;
  background-color: rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  position: relative;
  animation: bubble-float 2s ease-in-out infinite;
}

.bubble::before {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 3px solid transparent;
  border-right: 3px solid transparent;
  border-top: 4px solid rgba(255, 255, 255, 0.6);
}

/* 小手 - 迷你尺寸，趴在按钮上 */
.papa-hands {
  display: flex;
  justify-content: space-between;
  position: absolute;
  bottom: -8px; /* 调整位置，确保只趴在按钮上 */
  left: -5px;
  right: -5px;
}

.papa-hands::before,
.papa-hands::after {
  content: '';
  width: 10px;
  height: 9px;
  background-color: #ffd166;
  border-radius: 10px 10px 5px 5px; /* 圆润的手部 */
  box-shadow: 0 1px 4px rgba(255, 209, 102, 0.3);
  transition: all 0.3s ease;
  border: 0.5px solid rgba(255, 255, 255, 0.5);
}

/* 睡觉状态下的手部颜色 */
.papa-hat.sleeping + .papa-hands::before,
.papa-hat.sleeping + .papa-hands::after {
  background-color: #ffca58;
}

/* 勾选同意后手部颜色变化 */
.papa-hat.agreed + .papa-hands::before,
.papa-hat.agreed + .papa-hands::after {
  background-color: #ffe082;
}

/* 呼吸动画 */
@keyframes breathe {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

/* 浮动动画 */
@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-3px);
  }
}

/* 渐隐动画 */
@keyframes fade {
  0%, 100% {
    opacity: 0.5;
  }
  50% {
    opacity: 0.9;
  }
}

/* 泡泡浮动动画 */
@keyframes bubble-float {
  0%, 100% {
    transform: translateY(0) scale(1);
    opacity: 0.7;
  }
  50% {
    transform: translateY(-10px) scale(1.2);
    opacity: 0.9;
  }
}
</style>
