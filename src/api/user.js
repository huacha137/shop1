import axios from 'axios'
const req = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000
})

export default {
  // 新增用户（适配后端 POST /user）
  addUser(user) {
    return req.post('/user', user)
  },
  // 根据ID查用户（后端 GET /user/{id}）
  getUserById(id) {
    return req.get(`/user/${id}`)
  },
  // 查所有用户（后端 GET /user）
  getAllUsers() {
    return req.get('/user')
  },
  // 修改用户（后端 PUT /user）
  updateUser(user) {
    return req.put('/user', user)
  },
  // 删除用户（后端 DELETE /user/{id}）
  deleteUser(id) {
    return req.delete(`/user/${id}`)
  }
}