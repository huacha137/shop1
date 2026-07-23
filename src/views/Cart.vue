<template>
  <div style="padding:20px">
    <h2>购物车管理</h2>
    <div style="margin-bottom:20px;display:flex;gap:10px;align-items:center">
      <el-input v-model="newCart.userId" placeholder="用户ID" style="width:120px"></el-input>
      <el-input v-model="newCart.productId" placeholder="商品ID" style="width:120px"></el-input>
      <el-input v-model="newCart.quantity" placeholder="数量" style="width:100px"></el-input>
      <el-button type="primary" @click="addCart">加入购物车</el-button>
      <el-button type="warning" @click="clearCart">清空购物车</el-button>
      <el-button @click="loadCart">查询购物车</el-button>
    </div>

    <el-table :data="cartList" border>
      <el-table-column prop="id" label="购物车ID"></el-table-column>
      <el-table-column prop="userId" label="用户ID"></el-table-column>
      <el-table-column prop="productId" label="商品ID"></el-table-column>
      <el-table-column prop="quantity" label="数量"></el-table-column>
      <el-table-column prop="createTime" label="创建时间"></el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button size="mini" type="danger" @click="deleteCart(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  data() {
    return {
      cartList: [],
      newCart: {
        userId: null,
        productId: null,
        quantity: 1
      }
    }
  },
  mounted() {
    // 默认查询用户ID=4的购物车
    this.newCart.userId = 4
    this.loadCart()
  },
  methods: {
    async loadCart() {
      try {
        const res = await this.$axios.get(`/cart/user/${this.newCart.userId}`)
        if (res.data.code === 200) {
          this.cartList = res.data.data
        }
      } catch (e) {
        console.error('查询购物车失败', e)
      }
    },
    async addCart() {
      try {
        await this.$axios.post('/cart/add', this.newCart)
        this.$message.success('加入购物车成功')
        this.loadCart()
      } catch (e) {
        this.$message.error('加入购物车失败')
      }
    },
    async clearCart() {
      await this.$axios.delete(`/cart/clear/${this.newCart.userId}`)
      this.$message.success('清空购物车成功')
      this.loadCart()
    },
    async deleteCart(id) {
      await this.$axios.delete(`/cart/${id}`)
      this.$message.success('删除成功')
      this.loadCart()
    }
  }
}
</script>