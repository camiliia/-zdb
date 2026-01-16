<template>
  <div class="container">
    <div class="card">
      <TreadmillProgress :progress="35" questionType="multiple" />
      
      
      <QuestionCheckbox
        ref="questionRef"
        :question="question"
        v-model="selectedChannels"
        v-model:otherModelValue="otherChannel"
      />
      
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
import QuestionCheckbox from '../../components/QuestionCheckbox.vue'
import TreadmillProgress from '../../components/TreadmillProgress.vue'

const router = useRouter()
const store = useStore()
const questionRef = ref(null)

// 问题配置
const question = reactive({
  title: 'B2. 信息渠道：您主要通过什么途径了解并选择这些项目？【多选题】',
  required: true,
  hasOther: true,
  options: [
    { label: '小红书、抖音等社交媒体推荐', value: 'xiaohongshu' },
    { label: '大众点评、美团等生活平台', value: 'meituan' },
    { label: '朋友或KOL推荐', value: 'friend' },
    { label: '线下路过或广告', value: 'offline_ad' },
    { label: '搜索引擎主动搜索', value: 'search' },
    { label: '其他', value: 'other' }
  ]
})

// 当前答案
// 从Vuex中恢复之前保存的答案
const selectedChannels = ref(store.state.part_b?.b2_channels || [])
const otherChannel = ref(store.state.part_b?.b2_channel_other || '')

// 上一题
const prevQuestion = () => {
  // 保存当前答案
  if (!store.state.part_b) {
    store.commit('initPartB')
  }
  
  store.commit('updatePartB', {
    b2_channels: selectedChannels.value,
    b2_channel_other: otherChannel.value
  })
  
  // 跳转到上一题
  router.push('/question/b1')
}

// 下一题
const nextQuestion = () => {
  // 验证答案
  if (!questionRef.value.validate()) {
    return
  }
  
  // 保存答案
  store.commit('updatePartB', {
    b2_channels: selectedChannels.value,
    b2_channel_other: otherChannel.value
  })
  
  // 跳转到下一题
  router.push('/question/b3')
}
</script>

<style scoped>
</style>
