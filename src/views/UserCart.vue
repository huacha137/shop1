<template>
  <div class="user-cart-page">
    <h2>我的购物车</h2>

    <div v-if="cartList.length === 0" class="empty">
      购物车空空如也，快去挑选商品吧～
    </div>

    <div v-else class="cart-list">
      <div class="cart-item" v-for="item in cartList" :key="item.id">
        <div class="item-info">
          <div>商品ID：{{ item.productId }}</div>
          <div>数量：{{ item.quantity }}</div>
          <div>加入时间：{{ item.createTime }}</div>
        </div>

        <div class="item-btn">
          <el-button size="mini" @click="updateNum(item.id, item.quantity - 1)">-</el-button>
          <span style="margin:0 8px">{{ item.quantity }}</span>
          <el-button size="mini" @click="updateNum(item.id, item.quantity + 1)">+</el-button>
          <el-button size="mini" type="danger" @click="delItem(item.id)">删除</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "UserCart",
  data() {
    return {
      cartList: []
    }
  },
  mounted() {
    this.loadCart()
  },
  methods: {
    async loadCart() {
      const userId = localStorage.getItem("userId")
      if (!userId) {
        this.$message.warning("请先登录")
        this.$router.push("/login")
        return
      }
      try {
        const res = await this.$axios.get(`/cart/user/${userId}`)
        if (res.data.code === 200) {
          this.cartList = res.data.data
        }
      } catch (e) {
        console.error(e)
      }
    },

    async updateNum(cartId, num) {
      if (num < 1) {
        this.$message.warning("数量不能小于1")
        return
      }
      try {
        await this.$axios.put("/cart/update", {
          id: cartId,
          quantity: num
        })
        this.loadCart()
      } catch (e) {
        console.error(e)
      }
    },

    async delItem(cartId) {
      try {
        await this.$axios.delete(`/cart/${cartId}`)
        this.$message.success("删除成功")
        this.loadCart()
      } catch (e) {
        console.error(e)
      }
    }
  }
}
</script>

<style scoped>
.user-cart-page {
  width: 900px;
  margin: 30px auto;
}
.empty {
  text-align: center;
  padding: 60px 0;
  color: #999;
}
.cart-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #eee;
  margin-bottom: 10px;
  border-radius: 8px;
}
</style>