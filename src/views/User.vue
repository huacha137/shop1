<template>
  <div style="padding:20px">
    <h2>用户管理</h2>
    <el-form :inline="true" style="margin-bottom:20px">
      <el-form-item label="用户名">
        <el-input v-model="newUser.username" placeholder="请输入用户名"></el-input>
      </el-form-item>
      <el-form-item label="密码">
        <el-input v-model="newUser.password" placeholder="请输入密码" type="password"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="addUser">添加用户</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="userList" border>
      <el-table-column prop="id" label="用户ID"></el-table-column>
      <el-table-column prop="username" label="用户名"></el-table-column>
      <el-table-column prop="email" label="邮箱"></el-table-column>
      <el-table-column prop="phone" label="手机号"></el-table-column>
      <el-table-column prop="role" label="角色"></el-table-column>
      <el-table-column prop="createTime" label="创建时间"></el-table-column>
      <el-table-column prop="updateTime" label="更新时间"></el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button size="mini" type="warning" @click="openEdit(scope.row)">编辑</el-button>
          <el-button size="mini" type="danger" @click="deleteUser(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 用户编辑弹窗 -->
    <el-dialog title="编辑用户" :visible.sync="editDialog">
      <el-form>
        <el-form-item label="邮箱">
          <el-input v-model="editForm.email"></el-input>
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone"></el-input>
        </el-form-item>
        <el-form-item label="新密码(留空不修改)">
          <el-input v-model="editForm.password"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="editDialog = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存修改</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      userList: [],
      newUser: {
        username: '',
        password: '',
        role: 'user'
      },
      // 编辑弹窗变量
      editDialog: false,
      editForm: {
        id: null,
        email: '',
        phone: '',
        password: ''
      }
    }
  },
  mounted() {
    this.loadUsers()
  },
  methods: {
    // 原有加载用户（无需改动）
    async loadUsers() {
      try {
        const res = await this.$axios.get('/user/list')
        if (res.data.code === 200) {
          this.userList = res.data.data
        }
      } catch (e) {
        console.error('加载用户失败', e)
      }
    },
    // 原有新增用户（无需改动）
    async addUser() {
      try {
        await this.$axios.post('/user/add', this.newUser)
        this.$message.success('添加成功')
        this.newUser = { username: '', password: '', role: 'user' }
        this.loadUsers()
      } catch (e) {
        this.$message.error('添加失败')
      }
    },
    // 原有删除用户（无需改动）
    async deleteUser(id) {
      await this.$axios.delete(`/user/${id}`)
      this.$message.success('删除成功')
      this.loadUsers()
    },
    // 打开编辑弹窗，回填数据
    openEdit(row) {
      this.editDialog = true
      this.editForm = {
        id: row.id,
        email: row.email,
        phone: row.phone,
        password: '' // 密码默认空，不填则后端不修改密码
      }
    },
    // 提交更新，对接后端PUT /user/update
    async submitEdit() {
      try {
        await this.$axios.put('/user/update', this.editForm)
        this.$message.success('修改成功，更新时间自动刷新')
        this.editDialog = false
        this.loadUsers()
      } catch (err) {
        this.$message.error('修改失败')
      }
    }
  }
}
</script>