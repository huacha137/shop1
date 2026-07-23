import Vue from 'vue'
import App from './App.vue'
import router from './router'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import axios from 'axios'

Vue.config.productionTip = false
Vue.use(ElementUI)

// 部署适配版：统一使用相对路径 /api
// 线上由 Vercel 反向代理转发到后端，本地可通过 devServer 代理到 localhost:8081
Vue.prototype.$axios = axios.create({
  baseURL: '/api',
  timeout: 15000 // 线上延长超时，避免 Render 冷启动时请求直接失败
})

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')