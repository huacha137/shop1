import axios from 'axios'
const req = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000
})

export default {
  // 根据用户ID查订单（后端 GET /order/user/{userId}）
  getByUser(userId) {
    return req.get(`/order/user/${userId}`)
  },
  // 创建订单（后端 POST /order）
  create(data) {
    return req.post('/order', data)
  },
  // 删除订单（后端 DELETE /order/{id}）
  delete(id) {
    return req.delete(`/order/${id}`)
  }
}