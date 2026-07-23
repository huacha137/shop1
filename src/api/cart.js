import axios from 'axios'

const req = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000
})

export default {
  // 对应你后端 GET /cart/user/{userId}
  getByUser(userId) {
    return req.get(`/cart/user/${userId}`)
  },

  // 对应你后端 POST /cart/add
  addCart(cart) {
    return req.post('/cart/add', cart)
  },

  // 对应你后端 DELETE /cart/{id}
  deleteCart(id) {
    return req.delete(`/cart/${id}`)
  },

  // 对应你后端 DELETE /cart/clear/{userId}
  clearCart(userId) {
    return req.delete(`/cart/clear/${userId}`)
  }
}