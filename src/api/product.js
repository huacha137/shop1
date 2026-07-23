import axios from 'axios'
const req = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000
})

export default {
  getAllProducts() {
    return req.get('/product')
  },
  addProduct(data) {
    return req.post('/product', data)
  },
  updateProduct(data) {
    return req.put('/product', data)
  },
  deleteProduct(id) {
    return req.delete(`/product/${id}`)
  },
  // 给详情页使用
  getProductById(id) {
    return req.get(`/product/${id}`)
  }
}