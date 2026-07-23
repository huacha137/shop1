<template>
  <div id="app">
    <ul v-if="isAdminPage">
      <li><router-link to="/product">商品管理</router-link></li>
      <li><router-link to="/user">用户管理</router-link></li>
      <li><router-link to="/cart">购物车管理</router-link></li>
      <li><router-link to="/order">订单管理</router-link></li>
    </ul>

    <router-view />

    <div class="ai-float">
      <div class="ai-window">
        <div class="ai-header" @click="aiOpen = !aiOpen">
          AI 助手 {{ aiOpen ? '−' : '+' }}
        </div>
        <div v-show="aiOpen" class="ai-body">
          <div class="ai-message-box" ref="msgBox">
            <div v-for="(item, idx) in messages" :key="idx" class="msg">
              <div v-if="item.role === 'user'" class="user-msg">{{ item.content }}</div>
              
              <div v-else class="ai-msg">
                <div v-if="item.type === 'text'">
                  {{ item.content }}
                </div>

                <div v-if="item.type === 'products'">
                  <div class="ai-tip">{{ item.content }}</div>
                  <div class="ai-product-list">
                    <div
                      v-for="p in item.products"
                      :key="p.id"
                      class="ai-product-card"
                      @click="goDetail(p.id)"
                    >
                      <!-- ✅ 修复：使用全局图片格式化 -->
                      <img :src="formatAiImg(p.imageUrl)" class="card-img" alt="商品图片" />
                      <div class="card-info">
                        <div class="card-name">{{ p.name }}</div>
                        <div class="card-price">¥{{ p.price }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="ai-input-box">
            <el-input v-model="question" placeholder="输入问题..." @keyup.enter="sendAI" />
            <el-button type="primary" @click="sendAI">发送</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// 导入全局图片工具
import { formatImgUrl } from '@/utils/imgUtil'

export default {
  data() {
    return {
      aiOpen: false,
      question: '',
      messages: [{ role: 'ai', type: 'text', content: '你好！我是商城AI助手' }]
    }
  },
  computed: {
    isAdminPage() {
      const pages = ['/product', '/user', '/cart', '/order']
      return pages.includes(this.$route.path)
    },
    userRole() {
      return localStorage.getItem('role') || 'visitor'
    },
    userId() {
      const id = localStorage.getItem('userId')
      return id === null || id === 'undefined' ? '' : id
    }
  },
  methods: {
    // ✅ AI 图片统一格式化
    formatAiImg(imgStr) {
      return formatImgUrl(imgStr)
    },

    async sendAI() {
      if (!this.question) return
      const q = this.question.trim()
      this.question = ''

      this.messages.push({ role: 'user', content: q })
      this.$nextTick(() => this.$refs.msgBox.scrollTop = 99999)

      try {
        const res = await this.$axios.post('http://localhost:8081/ai/chat', {
          question: q,
          role: this.userRole,
          userId: this.userId
        })

        console.log("✅ AI 后端返回：", res.data)
        const data = res.data.data

        this.messages.push({
          role: 'ai',
          type: data.type || 'products',
          content: data.content || '为你找到相关商品：',
          products: data.products || []
        })

      } catch (e) {
        console.error("❌ AI 请求错误：", e)
        this.messages.push({
          role: 'ai',
          type: 'text',
          content: 'AI服务异常，请稍后重试'
        })
      }

      this.$nextTick(() => this.$refs.msgBox.scrollTop = 99999)
    },

    goDetail(id) {
      this.$router.push(`/product/${id}`)
      this.aiOpen = false
    },

    logout() {
      localStorage.clear()
      this.$router.push('/login')
    }
  }
}
</script>

<style>
* { margin:0; padding:0; box-sizing:border-box; }
ul { display:flex; background:#333; list-style:none; }
li { padding:15px 20px; }
a { color:white; text-decoration:none; }
a.router-link-active { color:#ff5000; font-weight:bold; }

.ai-float {
  position:fixed;
  bottom:20px;
  right:20px;
  z-index:9999;
}
.ai-window {
  width:330px;
  background:white;
  border-radius:10px;
  box-shadow:0 0 15px rgba(0,0,0,0.1);
  overflow:hidden;
}
.ai-header {
  background:#1989fa;
  color:white;
  padding:10px 14px;
  cursor:pointer;
  font-weight:bold;
}
.ai-body { height:420px; display:flex; flex-direction:column; }
.ai-message-box { flex:1; padding:12px; background:#f7fafa; overflow-y:auto; }
.msg { margin-bottom:8px; }
.user-msg {
  max-width:70%;
  padding:6px 10px;
  background:#1989fa;
  color:white;
  border-radius:6px;
  margin-left:auto;
  text-align:right;
}
.ai-msg {
  max-width:100%;
  padding:6px 10px;
  background:white;
  border:1px solid #eee;
  border-radius:6px;
}
.ai-input-box { display:flex; padding:8px; gap:6px; }

.ai-tip {
  font-size:13px;
  color:#666;
  margin-bottom:6px;
}
.ai-product-list {
  display:flex;
  flex-direction:column;
  gap:6px;
}
.ai-product-card {
  display:flex;
  align-items:center;
  gap:8px;
  padding:6px;
  background:#f9f9f9;
  border-radius:6px;
  cursor:pointer;
}
.ai-product-card:hover {
  background:#e6f7ff;
}
.card-img {
  width:50px;
  height:50px;
  object-fit:cover;
  border-radius:4px;
}
.card-info { flex:1; }
.card-name { font-size:13px; font-weight:500; margin-bottom:2px; }
.card-price { font-size:14px; color:#f56c6c; font-weight:bold; }
</style>