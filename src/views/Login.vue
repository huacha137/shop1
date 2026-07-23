<template>
  <div class="login-page">
    <div class="login-box">
      <h2>系统登录</h2>
      <el-input 
        v-model="username" 
        placeholder="账号" 
        style="margin-bottom:15px"
        :disabled="loading"
      ></el-input>
      <el-input 
        v-model="password" 
        placeholder="密码" 
        type="password" 
        style="margin-bottom:15px"
        :disabled="loading"
      ></el-input>
      <el-button 
        type="primary" 
        @click="login" 
        style="width:100%"
        :disabled="loading"
      >
        {{ loading ? "登录中..." : "登录" }}
      </el-button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return { 
      username: '', 
      password: '',
      loading: false  // 防双击锁
    }
  },
  methods: {
async login() {
  // 防重复点击
  if (this.loading) return;

  this.loading = true;
  try {
    const res = await this.$axios.post('/user/login', null, {
      params: { username: this.username, password: this.password }
    })

    if (res.data.code === 200) {
      const user = res.data.data;
      const role = user.role;

      localStorage.setItem('userId', user.id);
      localStorage.setItem('role', role);
      localStorage.setItem('username', this.username);

      this.$message.success(res.data.msg)

      // ========= 安全跳转：防止重复导航报错 =========
      let targetPath = role === 'admin' ? '/product' : '/shop';
      
      if (this.$route.path !== targetPath) {
        // ✅ 删掉 err，ESLint 就不会报错了
        this.$router.push(targetPath).catch(() => {});
      }
    } else {
      this.$message.error(res.data.msg)
    }
  } catch (e) {
    this.$message.error('登录失败')
  } finally {
    this.loading = false;
  }
}
  }
}
</script>

<style scoped>
.login-page{height:100vh;display:flex;align-items:center;justify-content:center;background:#f5f5f5}
.login-box{width:360px;background:#fff;padding:30px;border-radius:8px;box-shadow:0 0 10px #00000015}
h2{text-align:center;margin-bottom:20px}
</style>