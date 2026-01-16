# 绵阳青年疗愈消费行为问卷小程序

## 项目概述

基于《绵阳青年疗愈消费行为双轨研究》调查问卷，开发的一个移动端优先、适配PC端的问卷小程序，用于收集用户填写的数据并提交至后端。

## 技术栈

- **框架**：Vue 3 + Vite
- **路由**：Vue Router 4
- **状态管理**：Vuex 4
- **UI组件**：自定义组件（疯狂动物城主题）
- **HTTP请求**：Axios

## 项目结构

```
src/
├── assets/          # 静态资源
│   └── styles/      # 样式文件
├── components/      # 自定义组件
│   ├── QuestionCheckbox.vue   # 多选题组件
│   ├── QuestionRadio.vue      # 单选题组件
│   ├── QuestionRank.vue       # 排序题组件
│   ├── QuestionRate.vue       # 评分题组件
│   └── QuestionText.vue       # 文本题组件
├── pages/           # 页面文件
│   ├── question/    # 各题页面
│   │   ├── A1.vue   # A部分题目
│   │   ├── B0.vue   # B部分题目
│   │   ├── ...      # 其他题目页面
│   ├── Home.vue     # 首页
│   ├── Submit.vue   # 提交页
│   └── Complete.vue # 完成页
├── router/          # 路由配置
├── store/           # 状态管理
├── utils/           # 工具函数
│   └── api.js       # API请求封装
├── App.vue          # 根组件
└── main.js          # 入口文件
```

## 核心功能

### 1. 问卷题型支持
- ✅ 单选题
- ✅ 多选题（支持限选数量）
- ✅ 排序题
- ✅ 评分题（1-5分）
- ✅ 开放式文本题
- ✅ 填空题

### 2. 跳转逻辑

根据A4题的回答，实现智能跳转：
- 选择「付费参加过」→ 跳至B部分
- 选择「参与过社群」→ 跳至C部分
- 选择「两者都参加过」→ 跳至B部分，B部分结束后自动跳至C部分
- 选择「都未参加过」→ 跳至D部分

### 3. 数据收集与提交

- 使用Vuex管理问卷数据
- 支持数据本地存储
- 封装API请求，实现数据提交至后端
- 提交前显示问卷摘要，供用户确认

## 使用方法

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 配置说明

### API配置

在 `src/utils/api.js` 中配置API基础URL：

```javascript
const api = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || '/api',
  // ...其他配置
})
```

### 环境变量

可以创建 `.env` 文件配置环境变量：

```
VUE_APP_API_BASE_URL=https://api.example.com
```

## 疯狂动物城主题

- 采用朱迪蓝和尼克橙作为主题色
- 简洁明快的界面设计
- 移动端友好的操作体验

## 注意事项

1. 请确保后端API与前端数据格式保持一致
2. 建议在移动端和PC端分别测试兼容性
3. 定期备份问卷数据

## 许可证

MIT License
