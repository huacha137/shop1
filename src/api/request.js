// src/utils/request.js
import axios from 'axios'

// 创建axios实例
const service = axios.create({
  baseURL: '/api', // Vercel代理路径，线上部署专用，避免跨域
  timeout: 5000 // 请求超时时间
})

// 请求拦截器：统一设置请求头
service.interceptors.request.use(
  config => {
    config.headers['Content-Type'] = 'application/json;charset=utf-8'
    return config
  },
  error => {
    console.error('请求错误：', error)
    return Promise.reject(error)
  }
)

// 响应拦截器：统一处理后端返回数据
service.interceptors.response.use(
  response => {
    // 直接剥离axios外层，返回后端原生Result
    return response.data
  },
  error => {
    console.error('接口响应异常：', error)
    // 统一封装错误信息
    return Promise.reject({
      code: 500,
      msg: error.message || '服务器请求失败'
    })
  }
)

export default service